---
sidebar_position: 3
title: Webhook Security Best Practices
description: Secure webhook endpoints against attacks and data leaks
---

# Webhook Security Best Practices

Webhooks expose your server to external requests. Implement proper security.

## Signature Verification - The Must-Have

Every webhook service provides a way to sign requests. Always verify.

```typescript
// Get webhook secret from environment
const WEBHOOK_SECRET = process.env.SVIX_WEBHOOK_SECRET;
if (!WEBHOOK_SECRET) throw new Error('Missing webhook secret');

export async function POST(request: Request) {
  const payload = await request.text();
  const signature = request.headers.get('svix-id');
  const timestamp = request.headers.get('svix-timestamp');
  const previousSignature = request.headers.get('svix-signature');

  if (!signature || !timestamp || !previousSignature) {
    return Response.json(
      { error: 'Missing webhook headers' },
      { status: 400 }
    );
  }

  // Verify signature
  try {
    const svix = new Svix(WEBHOOK_SECRET);
    svix.verify(payload, {
      'svix-id': signature,
      'svix-timestamp': timestamp,
      'svix-signature': previousSignature,
    });
  } catch (error) {
    console.error('Signature verification failed:', error);
    return Response.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  // Signature valid, continue processing
  const event = JSON.parse(payload);
  return handleEvent(event);
}
```

## IP Whitelisting

Restrict webhooks to known IP addresses:

```typescript
// Get webhook service IPs
// Most services publish their webhook IPs
// Example: Stripe, GitHub, Svix all publish ranges

const ALLOWED_IPS = [
  '192.0.2.1',
  '192.0.2.2',
  '2001:db8::/32',
];

export async function POST(request: Request) {
  const clientIP = request.headers.get('x-forwarded-for')?.split(',')[0];

  if (!clientIP || !isIPAllowed(clientIP)) {
    console.warn(`Webhook from unauthorized IP: ${clientIP}`);
    return Response.json(
      { error: 'Unauthorized' },
      { status: 403 }
    );
  }

  // Continue processing
}
```

## Rate Limiting

Prevent webhook flooding:

```typescript
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(100, '1 m'),
});

export async function POST(request: Request) {
  const { success } = await ratelimit.limit(`webhook:${request.headers.get('x-forwarded-for')}`);

  if (!success) {
    return Response.json(
      { error: 'Too many requests' },
      { status: 429 }
    );
  }

  // Continue processing
}
```

## Timeout Protection

Prevent slow loris attacks (extremely slow requests):

```typescript
export async function POST(request: Request) {
  // Set timeout for processing
  const timeout = setTimeout(() => {
    console.error('Webhook processing timeout');
    // Log but don't crash
  }, 30000); // 30 second timeout

  try {
    const body = await request.text();
    const event = JSON.parse(body);
    
    // Process webhook
    await handleEvent(event);
    
    clearTimeout(timeout);
    return Response.json({ received: true });
  } catch (error) {
    clearTimeout(timeout);
    return Response.json(
      { error: 'Processing failed' },
      { status: 500 }
    );
  }
}
```

## Input Validation

Never assume webhook structure:

```typescript
import { z } from 'zod';

const webhookSchema = z.object({
  id: z.string(),
  type: z.enum(['order.placed', 'payment.received']),
  timestamp: z.number(),
  data: z.object({
    order_id: z.string(),
    amount: z.number().positive(),
    currency: z.string().length(3),
  }),
});

export async function handleEvent(payload: unknown) {
  const result = webhookSchema.safeParse(payload);

  if (!result.success) {
    console.error('Invalid webhook payload:', result.error);
    // Still return 200 (don't retry invalid payloads)
    return Response.json({ received: true });
  }

  const event = result.data;
  // Process trusted event
}
```

## Logging and Monitoring

Log all webhooks for debugging and security:

```typescript
export async function POST(request: Request) {
  const startTime = Date.now();
  const signature = request.headers.get('x-webhook-signature');
  const eventId = request.headers.get('x-webhook-id');

  try {
    const body = await request.text();
    
    // Log receipt (don't log sensitive data)
    console.log('[Webhook]', {
      eventId,
      signaturePrefix: signature?.slice(0, 10),
      size: body.length,
    });

    // ... verification and processing ...

    const duration = Date.now() - startTime;
    console.log('[Webhook] Success', {
      eventId,
      duration,
    });

    return Response.json({ received: true });
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error('[Webhook] Failed', {
      eventId,
      error: error instanceof Error ? error.message : 'Unknown',
      duration,
    });

    // Send to monitoring service (Sentry, DataDog, etc)
    await Sentry.captureException(error, {
      tags: { webhook: true, eventId },
    });

    return Response.json(
      { error: 'Processing failed' },
      { status: 500 }
    );
  }
}
```

## Replay Attack Prevention

Prevent old events from being replayed:

```typescript
export async function handleEvent(event: any) {
  const eventTimestamp = event.timestamp * 1000; // Convert to ms
  const now = Date.now();
  const maxAge = 5 * 60 * 1000; // 5 minutes

  if (now - eventTimestamp > maxAge) {
    console.error('Event too old, likely replay attack:', event.id);
    // Return 200 to stop retries, but don't process
    return Response.json({ received: true });
  }

  // Continue processing
}
```

## Secrets Management

```typescript
// ✅ Good: Use environment variables
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

// ✅ Good: Rotate secrets regularly
const { secret, rotatedAt } = await getActiveWebhookSecret();

// ❌ Bad: Hardcode secrets
const WEBHOOK_SECRET = 'sk_live_abc123...';

// ❌ Bad: Store in database without encryption
await db.query('INSERT INTO secrets (value) VALUES ($1)', [secret]);

// ✅ Good: Use secret management service
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';

const client = new SecretsManagerClient();
const command = new GetSecretValueCommand({ SecretId: 'webhook-secret' });
const response = await client.send(command);
const secret = response.SecretString;
```

## Webhook Security Checklist

✅ Verify all signatures  
✅ Whitelist IP addresses (if possible)  
✅ Rate limit webhook endpoint  
✅ Validate input structure with schema  
✅ Implement timeout protection  
✅ Log all webhooks  
✅ Prevent replay attacks  
✅ Store secrets securely  
✅ Monitor for anomalies  
✅ Test with service's simulation tool  

## Key Takeaways

✅ Signature verification is mandatory  
✅ Never trust webhook structure  
✅ Implement multiple layers of defense  
✅ Monitor and alert on suspicious activity  
✅ Keep secrets out of code  

