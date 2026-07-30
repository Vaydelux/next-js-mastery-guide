---
sidebar_position: 1
title: Product Analytics Fundamentals
description: Event tracking architecture - vendor-agnostic, composing with existing Payments
---

# Product Analytics Fundamentals

Track user behavior with server-side events that compose with your existing Stripe webhook infrastructure, without locking your app to one vendor.

## Client-Side vs Server-Side Events

Both have a place, but **server-side events are the source of truth for revenue-critical events.**

### Client-Side Events (Browser)

```typescript
// app/dashboard/page.tsx
'use client';
import { useEffect } from 'react';

export default function Dashboard() {
  useEffect(() => {
    // Client-side: fast, but unreliable
    fetch('/api/events', {
      method: 'POST',
      body: JSON.stringify({
        event: 'dashboard_viewed',
        timestamp: Date.now(),
      }),
    });
  }, []);

  return <div>Dashboard</div>;
}
```

**Problems with client-side:**
- Lost if user closes tab before request completes
- Ad blockers block event endpoints
- No access to secrets/context
- Duplicate events if network retries
- Inaccurate for backend operations

### Server-Side Events (Recommended)

```typescript
// app/actions.ts
'use server';
import { emitEvent } from '@/lib/analytics';

export async function upgradeSubscription(organizationId: string) {
  // Update database first (source of truth)
  await updateSubscription(organizationId, { plan: 'pro' });

  // Emit event server-side (guaranteed)
  await emitEvent('subscription_upgraded', {
    organizationId,
    newPlan: 'pro',
    timestamp: new Date(),
  });

  return { success: true };
}
```

**Benefits:**
- Guaranteed delivery (before response sent)
- Access to secrets and full context
- No ad blockers
- Single source of truth
- Works for background jobs

## Minimal Analytics Abstraction

Don't lock into one vendor. Build an abstraction layer.

### The Interface

```typescript
// lib/analytics.ts
export type EventName =
  | 'subscription_upgraded'
  | 'subscription_downgraded'
  | 'payment_failed'
  | 'feature_gate_checked'
  | 'invoice_created'
  | 'team_member_added';

export interface Event {
  name: EventName;
  organizationId: string;
  userId?: string;
  properties: Record<string, any>;
  timestamp: Date;
}

// Abstraction - not tied to any vendor
export async function emitEvent(
  name: EventName,
  properties: Record<string, any>
): Promise<void> {
  // Implementation below
}
```

### PostHog Implementation

```typescript
// lib/analytics.ts
import { PostHog } from 'posthog-node';

const posthog = new PostHog(
  process.env.POSTHOG_API_KEY,
  {
    host: process.env.POSTHOG_HOST,
  }
);

export async function emitEvent(
  name: EventName,
  properties: Record<string, any>
): Promise<void> {
  const { organizationId, userId } = properties;

  // PostHog groups events by organization
  posthog.capture({
    distinctId: userId || organizationId,
    event: name,
    properties,
    groups: {
      organization: organizationId,
    },
  });

  // Flush to ensure delivery
  await posthog.shutdownAsync();
}
```

### Alternative: Generic HTTP Backend

```typescript
// lib/analytics.ts
export async function emitEvent(
  name: EventName,
  properties: Record<string, any>
): Promise<void> {
  // Send to any analytics backend via HTTP
  const response = await fetch(
    process.env.ANALYTICS_BACKEND_URL,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.ANALYTICS_SECRET}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        event: name,
        properties,
        timestamp: new Date().toISOString(),
      }),
    }
  );

  if (!response.ok) {
    console.error('Analytics event failed:', await response.text());
    // Don't throw - analytics failures shouldn't crash your app
  }
}
```

## Composing with Payments: Emit from Webhook Handler

**Don't duplicate subscription logic.** The Stripe webhook (from Payments section) already handles subscription changes. Emit events from there.

### Stripe Webhook + Analytics

```typescript
// app/api/webhooks/stripe/route.ts
import Stripe from 'stripe';
import { emitEvent } from '@/lib/analytics';
import { db } from '@/lib/db';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  // Verify signature (from Payments section)
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    return Response.json({ error: 'Invalid signature' }, { status: 401 });
  }

  // Handle subscription events
  if (event.type === 'customer.subscription.updated') {
    const subscription = event.data.object;
    const previousSubscription = event.data.previous_attributes;

    // Get organization from metadata (set at checkout time)
    const organizationId = subscription.metadata.organization_id;

    // Update database (RLS handles tenant isolation)
    await db.query(
      `UPDATE subscriptions 
       SET plan = $1, status = $2, updated_at = NOW()
       WHERE stripe_subscription_id = $3`,
      [getPlanFromPrice(subscription.items.data[0].price.id), subscription.status, subscription.id]
    );

    // Emit event for analytics (new pattern)
    if (previousSubscription?.items?.data[0]?.price?.id !== subscription.items.data[0].price.id) {
      const oldPlan = getPlanFromPrice(previousSubscription.items.data[0].price.id);
      const newPlan = getPlanFromPrice(subscription.items.data[0].price.id);

      await emitEvent('subscription_changed', {
        organizationId,
        oldPlan,
        newPlan,
        amount: subscription.items.data[0].price.unit_amount,
      });
    }
  }

  if (event.type === 'invoice.payment_failed') {
    const invoice = event.data.object;
    const organizationId = invoice.metadata.organization_id;

    await emitEvent('payment_failed', {
      organizationId,
      amount: invoice.amount_due,
      invoiceId: invoice.id,
    });
  }

  return Response.json({ received: true });
}

function getPlanFromPrice(priceId: string): string {
  const plans: Record<string, string> = {
    [process.env.STRIPE_PRICE_FREE]: 'free',
    [process.env.STRIPE_PRICE_PRO]: 'pro',
    [process.env.STRIPE_PRICE_ENTERPRISE]: 'enterprise',
  };
  return plans[priceId] || 'unknown';
}
```

### Server Action + Analytics

```typescript
// app/actions.ts
'use server';
import { emitEvent } from '@/lib/analytics';
import { auth } from '@/lib/auth';

export async function createInvoice(
  clientId: string,
  amount: number
) {
  const session = await auth();
  const organizationId = session.user.organizationId;

  // Create invoice (from Forms & Validation)
  const invoice = await db.query(
    `INSERT INTO invoices (organization_id, client_id, amount)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [organizationId, clientId, amount]
  );

  // Emit event
  await emitEvent('invoice_created', {
    organizationId,
    invoiceId: invoice.rows[0].id,
    amount,
  });

  return invoice.rows[0];
}
```

## Querying Events for Business Insights

Once events are emitted, query them to answer business questions:

```sql
-- PostHog SQL: Which plans drive revenue?
SELECT
  properties.newPlan as plan,
  COUNT(*) as upgrades,
  SUM(properties.amount) as total_revenue
FROM events
WHERE event = 'subscription_changed'
GROUP BY properties.newPlan
ORDER BY total_revenue DESC;

-- Which features are used most by paying customers?
SELECT
  properties.featureName,
  COUNT(DISTINCT properties.organizationId) as users,
  COUNT(*) as total_checks
FROM events
WHERE event = 'feature_gate_checked'
AND properties.plan IN ('pro', 'enterprise')
GROUP BY properties.featureName
ORDER BY total_checks DESC;
```

## Key Takeaways

✅ Server-side events are the source of truth  
✅ Don't emit events from client-side only  
✅ Abstraction layer keeps you vendor-agnostic  
✅ Emit events from existing webhook handlers (don't duplicate logic)  
✅ Events compose with Payments, Auth, and Rate Limiting sections  
✅ Analytics failures shouldn't crash your app (use try-catch)  

