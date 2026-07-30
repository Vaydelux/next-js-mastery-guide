---
sidebar_position: 3
title: Subscription Gating
description: Wire subscription status to feature access - the composability point
---

# Subscription Gating

This is where it all composes: **Payments** (Stripe subscription) + **Auth** (user session) + **RLS** (tenant isolation) + **State** (feature availability).

## The Pattern: App Layer + DB Layer

Subscription checking and tenant isolation are **separate concerns that both apply:**

```
Request → Auth (who?) → Tenant check (which org?) → Subscription check (can they?)
   ↓          ↓              ↓                           ↓
Get session  Verify user   RLS enforces data      Feature gate applies
            is in org       isolation at DB       at app layer
```

## Subscription Schema

```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL UNIQUE REFERENCES organizations(id),
  stripe_subscription_id TEXT NOT NULL,
  plan TEXT NOT NULL, -- 'free', 'pro', 'enterprise'
  status TEXT NOT NULL, -- 'active', 'past_due', 'canceled'
  current_period_end TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Feature access by plan
-- free: 3 team members, 10 invoices/month
-- pro: 10 team members, 100 invoices/month, custom clients
-- enterprise: unlimited
```

## Middleware Check: Block After Payment Fails

```typescript
// middleware.ts
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function middleware(request: Request) {
  const session = await auth();

  if (!session?.user?.organizationId) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Check subscription status
  const subscription = await db.query(
    'SELECT status, current_period_end FROM subscriptions WHERE organization_id = $1',
    [session.user.organizationId]
  );

  const subStatus = subscription.rows[0]?.status;

  // Grace period logic
  const gracePeriodEnd = new Date();
  gracePeriodEnd.setDate(gracePeriodEnd.getDate() + 14);

  if (subStatus === 'past_due') {
    const daysOverdue = Math.floor(
      (Date.now() - subscription.rows[0].current_period_end.getTime()) / (1000 * 60 * 60 * 24)
    );

    // 14-day grace period before hard lockout
    if (daysOverdue > 14) {
      return NextResponse.redirect(new URL('/billing/reactivate', request.url));
    }
  }

  return NextResponse.next();
}
```

## Server Component: Check Subscription Tier

```typescript
// app/dashboard/layout.tsx
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const orgId = session.user.organizationId;

  // Fetch subscription tier
  const subscription = await db.query(
    'SELECT plan, status FROM subscriptions WHERE organization_id = $1',
    [orgId]
  );

  const plan = subscription.rows[0]?.plan || 'free';
  const isActive = subscription.rows[0]?.status === 'active';

  return (
    <DashboardContext.Provider value={{ plan, isActive }}>
      {children}
    </DashboardContext.Provider>
  );
}
```

## Feature Gate Component

```typescript
// components/feature-gate.tsx
'use client';
import { use } from 'react';
import { DashboardContext } from '@/app/dashboard/layout';

export function ProFeatureGate({
  children,
  fallback,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { plan } = use(DashboardContext);

  if (plan !== 'pro' && plan !== 'enterprise') {
    return fallback || <UpgradePrompt />;
  }

  return children;
}

export function UpgradePrompt() {
  return (
    <div className="border border-blue-200 bg-blue-50 p-4 rounded">
      <p>This feature requires a Pro plan.</p>
      <a href="/billing/upgrade">Upgrade now</a>
    </div>
  );
}
```

### Usage

```typescript
export default function TeamPage() {
  return (
    <div>
      <h1>Team Members</h1>

      <ProFeatureGate
        fallback={<UpgradePrompt />}
      >
        <AddMemberForm />
      </ProFeatureGate>
    </div>
  );
}
```

## Server Action with Quota Check

Enforce limits (e.g., free tier = 3 members max):

```typescript
// app/actions.ts
'use server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

const QUOTAS = {
  free: { maxMembers: 3, maxInvoices: 10 },
  pro: { maxMembers: 10, maxInvoices: 100 },
  enterprise: { maxMembers: Infinity, maxInvoices: Infinity },
};

export async function addTeamMember(email: string) {
  const session = await auth();
  const orgId = session.user.organizationId;

  // Get subscription tier
  const subscription = await db.query(
    'SELECT plan FROM subscriptions WHERE organization_id = $1',
    [orgId]
  );

  const plan = subscription.rows[0]?.plan || 'free';
  const quota = QUOTAS[plan];

  // Count current members
  const memberCount = await db.query(
    'SELECT COUNT(*) FROM members WHERE organization_id = $1',
    [orgId]
  );

  if (memberCount.rows[0].count >= quota.maxMembers) {
    throw new Error(
      `${plan} plan limited to ${quota.maxMembers} members. Upgrade to add more.`
    );
  }

  // Add member (RLS handles tenant isolation)
  return db.query(
    `INSERT INTO members (organization_id, user_id, role)
     SELECT $1, u.id, 'member'
     FROM auth_user u
     WHERE u.email = $2`,
    [orgId, email]
  );
}
```

## Webhook: Handle Payment Events

When Stripe webhook fires (payment_failed, subscription_updated):

```typescript
// app/api/webhooks/stripe/route.ts
import { stripe } from '@/lib/stripe';

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  // Verify signature (from Payments section)
  const event = stripe.webhooks.constructEvent(
    body,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET
  );

  if (event.type === 'customer.subscription.updated') {
    const subscription = event.data.object;

    // Update subscription status
    await db.query(
      `UPDATE subscriptions
       SET status = $1, updated_at = NOW()
       WHERE stripe_subscription_id = $2`,
      [subscription.status, subscription.id]
    );
  }

  if (event.type === 'invoice.payment_failed') {
    // Send grace period email to org
    const subscription = event.data.object;

    await db.query(
      `UPDATE subscriptions
       SET status = 'past_due'
       WHERE stripe_subscription_id = $1`,
      [subscription.subscription]
    );

    // Email: "Your payment failed. Retry or upgrade expires in 14 days"
  }

  return Response.json({ received: true });
}
```

## Key Takeaways

✅ Subscription checking happens at app layer (middleware + Server Actions)  
✅ Tenant isolation happens at database layer (RLS)  
✅ They're separate concerns that compose  
✅ Grace period before hard lockout (don't punish temporary payment issues)  
✅ Quotas enforced in Server Actions (prevents double-charging bugs)  

