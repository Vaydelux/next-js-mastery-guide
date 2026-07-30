---
sidebar_position: 1
title: Stripe Checkout & Webhooks
description: Implement secure payment processing and webhook handling
---

# Stripe Checkout & Webhooks

Securely process payments with Stripe, handling webhooks with proper verification and idempotency.

## Client-Side vs Server-Side Checkout

### Client-Side Redirect (Legacy)
```typescript
// NOT RECOMMENDED - less secure
import { loadStripe } from '@stripe/js';

const handleCheckout = async () => {
  const stripe = await loadStripe(process.env.NEXT_PUBLIC_STRIPE_KEY);
  await stripe?.redirectToCheckout({ sessionId: 'cs_test_...' });
};
```

### Server-Side Checkout Session (Recommended)
```typescript
// app/api/checkout/route.ts
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(request: Request) {
  try {
    const { userId, priceId } = await request.json();
    
    // Create checkout session on server
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'payment', // or 'subscription'
      success_url: `${process.env.NEXT_PUBLIC_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_URL}/cancel`,
      metadata: {
        userId, // Attach user info for webhook processing
      },
    });
    
    return Response.json({ sessionId: session.id });
  } catch (error) {
    console.error('Checkout error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
```

### Client-Side Redirect to Session
```typescript
// app/checkout/page.tsx
'use client';
import { useEffect, useState } from 'react';
import { loadStripe } from '@stripe/js';

export default function CheckoutPage() {
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);
    
    const response = await fetch('/api/checkout', {
      method: 'POST',
      body: JSON.stringify({
        userId: 'user_123',
        priceId: 'price_1234567890',
      }),
    });
    
    const { sessionId } = await response.json();
    
    // Redirect to Stripe checkout
    const stripe = await loadStripe(process.env.NEXT_PUBLIC_STRIPE_KEY);
    await stripe?.redirectToCheckout({ sessionId });
    
    setLoading(false);
  };

  return (
    <button onClick={handleCheckout} disabled={loading}>
      {loading ? 'Loading...' : 'Checkout'}
    </button>
  );
}
```

## Webhook Signature Verification

**Critical**: Always verify webhook signatures. Never trust webhook payloads without verification.

### The Raw Body Gotcha
In Next.js App Router, you must use the raw request body for signature verification:

```typescript
// app/api/webhooks/stripe/route.ts
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(request: Request) {
  // GOTCHA: Must get raw body, not JSON!
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return Response.json(
      { error: 'No signature header' },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    // Verify signature against raw body
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    return Response.json({ error: 'Invalid signature' }, { status: 400 });
  }

  // Handle event
  return handleWebhookEvent(event);
}
```

**Why raw body?** Stripe signs the exact bytes of the request. If you parse to JSON first, byte ordering may differ, breaking verification.

### Common Webhook Events

```typescript
async function handleWebhookEvent(event: Stripe.Event) {
  console.log(`Processing webhook event: ${event.type}`);

  switch (event.type) {
    case 'checkout.session.completed':
      return handleCheckoutComplete(event.data.object);
      
    case 'payment_intent.succeeded':
      return handlePaymentSucceeded(event.data.object);
      
    case 'invoice.payment_failed':
      return handlePaymentFailed(event.data.object);
      
    case 'customer.subscription.created':
      return handleSubscriptionCreated(event.data.object);
      
    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  return Response.json({ received: true });
}
```

## Idempotency - Handle Duplicate Events

Stripe retries webhooks. Your handler must be idempotent:

```typescript
// lib/webhook-handler.ts
import { db } from '@/lib/db';

export async function handleCheckoutComplete(
  session: Stripe.Checkout.Session
) {
  const stripeEventId = session.id; // or payment_intent id
  
  // Check if already processed
  const existing = await db.query(
    'SELECT id FROM processed_webhooks WHERE stripe_event_id = $1',
    [stripeEventId]
  );

  if (existing.rows.length > 0) {
    console.log(`Webhook already processed: ${stripeEventId}`);
    return Response.json({ 
      received: true, 
      message: 'Already processed' 
    });
  }

  try {
    // Process payment
    const userId = session.metadata?.userId;
    
    await db.query('BEGIN');
    
    // Update user subscription
    await db.query(
      'UPDATE users SET stripe_customer_id = $1, subscription_status = $2 WHERE id = $3',
      [session.customer, 'active', userId]
    );
    
    // Record processed event
    await db.query(
      'INSERT INTO processed_webhooks (stripe_event_id, event_type, processed_at) VALUES ($1, $2, NOW())',
      ['checkout.session.completed', session.id]
    );
    
    await db.query('COMMIT');
    
    // Send confirmation email
    await sendConfirmationEmail(userId);
    
    return Response.json({ received: true });
  } catch (error) {
    await db.query('ROLLBACK');
    console.error('Webhook processing failed:', error);
    
    // Return error so Stripe retries
    return Response.json(
      { error: 'Processing failed' },
      { status: 500 }
    );
  }
}
```

### Idempotency Schema

```sql
CREATE TABLE processed_webhooks (
  id SERIAL PRIMARY KEY,
  stripe_event_id VARCHAR(255) UNIQUE NOT NULL,
  event_type VARCHAR(100) NOT NULL,
  processed_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_processed_events ON processed_webhooks(stripe_event_id);
```

## Testing Webhooks Locally

Use Stripe CLI to forward webhooks to your localhost:

```bash
# Install Stripe CLI
# https://stripe.com/docs/stripe-cli

# Listen for webhook events
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Trigger test event
stripe trigger checkout.session.completed

# View event logs
stripe logs tail
```

## Error Handling and Retries

Stripe retries webhooks with exponential backoff:
- 5 minutes
- 30 minutes
- 2 hours
- 5 hours
- 10 hours

Return non-2xx status to trigger retry:

```typescript
export async function POST(request: Request) {
  try {
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    
    // Process event
    const result = await handleWebhookEvent(event);
    
    // Always return 200 on success
    return Response.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    
    // Return 500 to trigger retry
    return Response.json(
      { error: 'Processing error' },
      { status: 500 }
    );
  }
}
```

## Key Takeaways

✅ Always verify webhook signatures against raw body  
✅ Create checkout sessions server-side for security  
✅ Implement idempotency to handle retries  
✅ Store Stripe event IDs to prevent duplicate processing  
✅ Return appropriate HTTP status for retry logic  
✅ Test webhooks locally with Stripe CLI  

