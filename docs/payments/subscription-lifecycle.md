---
sidebar_position: 2
title: Subscription Lifecycle
description: Manage subscription states, billing, and customer portal
---

# Subscription Lifecycle

Handle subscription creation, renewal, cancellation, and customer self-service.

## Subscription States

```sql
-- Track subscription state
CREATE TABLE subscriptions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  stripe_customer_id VARCHAR(255) NOT NULL UNIQUE,
  stripe_subscription_id VARCHAR(255),
  status VARCHAR(50), -- trialing, active, past_due, canceled, unpaid
  plan_id VARCHAR(100),
  current_period_start TIMESTAMP,
  current_period_end TIMESTAMP,
  cancel_at TIMESTAMP,
  canceled_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## Handle Subscription Events

### Creation
```typescript
async function handleCustomerSubscriptionCreated(
  subscription: Stripe.Subscription
) {
  const userId = await getUserIdFromStripeCustomer(
    subscription.customer as string
  );

  await db.query(
    `INSERT INTO subscriptions 
     (user_id, stripe_customer_id, stripe_subscription_id, status, plan_id, 
      current_period_start, current_period_end, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
     ON CONFLICT (stripe_subscription_id) DO UPDATE SET
       status = $4,
       updated_at = NOW()`,
    [
      userId,
      subscription.customer,
      subscription.id,
      subscription.status,
      subscription.items.data[0].price.id,
      new Date(subscription.current_period_start * 1000),
      new Date(subscription.current_period_end * 1000),
    ]
  );

  await sendSubscriptionConfirmationEmail(userId);
}
```

### Renewal (Invoice Paid)
```typescript
async function handleInvoicePaymentSucceeded(
  invoice: Stripe.Invoice
) {
  if (!invoice.subscription) return; // Not subscription

  await db.query(
    `UPDATE subscriptions 
     SET status = $1, updated_at = NOW()
     WHERE stripe_subscription_id = $2`,
    ['active', invoice.subscription]
  );

  const subscription = await db.query(
    'SELECT user_id FROM subscriptions WHERE stripe_subscription_id = $1',
    [invoice.subscription]
  );

  const userId = subscription.rows[0].user_id;
  await sendInvoiceEmail(userId, invoice);
}
```

### Payment Failed
```typescript
async function handleInvoicePaymentFailed(
  invoice: Stripe.Invoice
) {
  if (!invoice.subscription) return;

  await db.query(
    `UPDATE subscriptions 
     SET status = $1, updated_at = NOW()
     WHERE stripe_subscription_id = $2`,
    ['past_due', invoice.subscription]
  );

  const subscription = await db.query(
    'SELECT user_id FROM subscriptions WHERE stripe_subscription_id = $1',
    [invoice.subscription]
  );

  const userId = subscription.rows[0].user_id;
  
  // Send payment failure email with retry link
  await sendPaymentFailedEmail(userId, invoice);
}
```

### Cancellation
```typescript
async function handleCustomerSubscriptionDeleted(
  subscription: Stripe.Subscription
) {
  await db.query(
    `UPDATE subscriptions 
     SET status = $1, canceled_at = NOW(), updated_at = NOW()
     WHERE stripe_subscription_id = $2`,
    ['canceled', subscription.id]
  );

  const sub = await db.query(
    'SELECT user_id FROM subscriptions WHERE stripe_subscription_id = $1',
    [subscription.id]
  );

  const userId = sub.rows[0].user_id;
  
  // Downgrade user features
  await db.query(
    'UPDATE users SET subscription_status = $1 WHERE id = $2',
    ['free', userId]
  );

  await sendCancellationEmail(userId);
}
```

## Customer Portal - Self-Service

Let customers manage subscriptions themselves:

```typescript
// app/api/customer-portal/route.ts
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(request: Request) {
  try {
    const { userId } = await request.json();
    
    // Get customer ID from database
    const user = await db.query(
      'SELECT stripe_customer_id FROM users WHERE id = $1',
      [userId]
    );

    if (!user.rows[0]?.stripe_customer_id) {
      return Response.json({ error: 'No customer found' }, { status: 404 });
    }

    // Create billing portal session
    const session = await stripe.billingPortal.sessions.create({
      customer: user.rows[0].stripe_customer_id,
      return_url: `${process.env.NEXT_PUBLIC_URL}/settings`,
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('Portal error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
```

## Manage Subscriptions

### Upgrade Plan
```typescript
// app/api/upgrade/route.ts
export async function POST(request: Request) {
  const { userId, newPriceId } = await request.json();
  
  const user = await db.query(
    'SELECT stripe_subscription_id FROM users WHERE id = $1',
    [userId]
  );

  const subscriptionId = user.rows[0].stripe_subscription_id;

  // Update subscription item
  const subscription = await stripe.subscriptions.update(subscriptionId, {
    items: [
      {
        id: (await stripe.subscriptions.retrieve(subscriptionId))
          .items.data[0].id,
        price: newPriceId,
      },
    ],
    proration_behavior: 'create_prorations', // Credit overpayment
  });

  return Response.json(subscription);
}
```

### Cancel Subscription
```typescript
// app/api/cancel/route.ts
export async function POST(request: Request) {
  const { userId } = await request.json();
  
  const user = await db.query(
    'SELECT stripe_subscription_id FROM users WHERE id = $1',
    [userId]
  );

  const subscriptionId = user.rows[0].stripe_subscription_id;

  // Cancel at end of billing period
  const subscription = await stripe.subscriptions.update(
    subscriptionId,
    {
      cancel_at_period_end: true, // Cancel at period end, not immediately
    }
  );

  return Response.json(subscription);
}
```

## Key Takeaways

✅ Track subscription state in database  
✅ Handle all subscription lifecycle events  
✅ Implement customer portal for self-service  
✅ Use proration for mid-cycle changes  
✅ Send transactional emails for key events  

