---
sidebar_position: 1
title: Webhook Fundamentals
description: Understand webhooks, signature verification, and common patterns
---

# Webhook Fundamentals

Webhooks are how external services push events to your application in real-time.

## What is a Webhook?

A webhook is an HTTP callback: when something happens on the external service, it makes a POST request to your server.

```
External Service              Your Server
     |                             |
     | User action occurs          |
     | (order placed, payment)     |
     |                             |
     +------- POST /webhook ------>|
     |   (event data)              |
     |                             | Process event
     |                             | Update database
     |                             |
```

## Why Webhooks?

- **Real-time**: No polling required
- **Efficient**: Push instead of pull
- **Reliable**: Service retries on failure
- **Scalable**: Events processed asynchronously

## Anatomy of a Webhook

### Incoming Webhook Request

```typescript
// Your webhook endpoint receives:
POST /api/webhooks/external-service

{
  "id": "evt_1234567890",
  "type": "order.completed",
  "timestamp": 1672531200,
  "data": {
    "order_id": "ord_9876543210",
    "customer_id": "cust_1234567890",
    "amount": 9999,
    "currency": "USD"
  }
}

// Headers include:
X-Webhook-Signature: sha256=abc123...
X-Webhook-ID: evt_1234567890
X-Webhook-Timestamp: 1672531200
```

## Signature Verification Pattern

Always verify webhooks are from the claimed sender (not spoofed).

### Generic Signature Verification

```typescript
// app/api/webhooks/external-service/route.ts
import crypto from 'crypto';

const WEBHOOK_SECRET = process.env.EXTERNAL_SERVICE_WEBHOOK_SECRET;

export async function POST(request: Request) {
  // Get raw body
  const body = await request.text();
  const signature = request.headers.get('X-Webhook-Signature');
  const timestamp = request.headers.get('X-Webhook-Timestamp');

  if (!signature || !timestamp) {
    return Response.json(
      { error: 'Missing signature or timestamp' },
      { status: 400 }
    );
  }

  // Verify signature
  const hash = crypto
    .createHmac('sha256', WEBHOOK_SECRET)
    .update(`${timestamp}.${body}`)
    .digest('hex');

  const expectedSignature = `sha256=${hash}`;

  // Constant-time comparison (prevents timing attacks)
  if (!crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  )) {
    console.error('Invalid webhook signature');
    return Response.json(
      { error: 'Invalid signature' },
      { status: 401 }
    );
  }

  // Signature valid, process event
  const event = JSON.parse(body);
  return handleWebhookEvent(event);
}
```

## Idempotency - Handle Duplicate Webhooks

Services retry webhooks if they don't get a 2xx response. Your handler must be idempotent.

```typescript
// Store processed event IDs
CREATE TABLE webhook_events (
  id SERIAL PRIMARY KEY,
  external_event_id VARCHAR(255) UNIQUE NOT NULL,
  event_type VARCHAR(100),
  processed_at TIMESTAMP DEFAULT NOW()
);

export async function handleWebhookEvent(event: any) {
  // Check if already processed
  const existing = await db.query(
    'SELECT id FROM webhook_events WHERE external_event_id = $1',
    [event.id]
  );

  if (existing.rows.length > 0) {
    console.log(`Event already processed: ${event.id}`);
    // Still return success to stop retries
    return Response.json({ received: true });
  }

  try {
    // Process event in transaction
    await db.query('BEGIN');

    // ... handle event ...

    // Mark as processed
    await db.query(
      'INSERT INTO webhook_events (external_event_id, event_type) VALUES ($1, $2)',
      [event.id, event.type]
    );

    await db.query('COMMIT');

    return Response.json({ received: true });
  } catch (error) {
    await db.query('ROLLBACK');
    console.error('Webhook processing failed:', error);
    
    // Return error to trigger retry
    return Response.json(
      { error: 'Processing failed' },
      { status: 500 }
    );
  }
}
```

## Retry Backoff Strategy

Services typically retry with exponential backoff:

```typescript
// Typical retry schedule
Attempt 1: Immediate
Attempt 2: 5 minutes
Attempt 3: 30 minutes
Attempt 4: 2 hours
Attempt 5: 5 hours
Attempt 6: 10 hours

// Total: ~17 hours, then give up
```

Your webhook handler should be fast and reliable:

```typescript
export async function handleWebhookEvent(event: any) {
  // ✅ Fast: only store to process later
  await db.query(
    'INSERT INTO pending_events (event_data) VALUES ($1)',
    [JSON.stringify(event)]
  );

  return Response.json({ received: true }); // Return immediately

  // ❌ Slow: process everything in webhook handler
  // This might timeout before service retries
  // for (const item of event.items) {
  //   // Complex processing
  // }
}
```

Better: Process asynchronously

```typescript
export async function handleWebhookEvent(event: any) {
  // Store event
  await db.query(
    'INSERT INTO webhook_events (event_data, processed) VALUES ($1, false)',
    [JSON.stringify(event)]
  );

  // Queue async processing (don't block response)
  fetch('/api/internal/process-webhook', {
    method: 'POST',
    body: JSON.stringify({ eventId: event.id }),
  }).catch(err => console.error('Async processing failed:', err));

  // Return immediately
  return Response.json({ received: true });
}

// Separate endpoint for internal async processing
export async function POST(request: Request) {
  const { eventId } = await request.json();

  const event = await db.query(
    'SELECT event_data FROM webhook_events WHERE external_event_id = $1',
    [eventId]
  );

  // Process the event
  await processEvent(JSON.parse(event.rows[0].event_data));

  // Mark as processed
  await db.query(
    'UPDATE webhook_events SET processed = true WHERE external_event_id = $1',
    [eventId]
  );

  return Response.json({ success: true });
}
```

## Testing Webhooks Locally

Forward external webhooks to localhost:

```bash
# Using ngrok
ngrok http 3000
# Gives you public URL: https://abc123.ngrok.io

# Update webhook endpoint in external service:
# https://abc123.ngrok.io/api/webhooks/external-service

# Now all webhooks forward to localhost:3000
```

Or use services like Svix for webhook testing:

```bash
npm install svix

# In development, use Svix to simulate webhooks
svix listen http://localhost:3000/api/webhooks
```

## Monitoring and Debugging

Log all webhooks:

```typescript
export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get('X-Webhook-Signature');

  // Log receipt
  console.log('[Webhook] Received', {
    timestamp: new Date().toISOString(),
    signature: signature?.slice(0, 20) + '...', // Don't log full sig
    bodySize: body.length,
  });

  try {
    // ... verification and processing ...
    console.log('[Webhook] Processed successfully');
    return Response.json({ received: true });
  } catch (error) {
    console.error('[Webhook] Processing failed:', {
      error: error instanceof Error ? error.message : 'Unknown',
      eventId: JSON.parse(body).id,
    });
    
    // Alert on failures (send to monitoring service)
    await alertMonitoring('Webhook processing failed', { error, body });
    
    return Response.json(
      { error: 'Processing failed' },
      { status: 500 }
    );
  }
}
```

## Key Takeaways

✅ Always verify signatures (prevent spoofing)  
✅ Implement idempotency (handle retries)  
✅ Return 2xx to stop retries, non-2xx to trigger them  
✅ Process asynchronously (don't block response)  
✅ Log all webhooks for debugging  
✅ Test with ngrok or webhook forwarding service  

