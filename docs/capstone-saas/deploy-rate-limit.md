---
sidebar_position: 4
title: Deploy & Rate Limit
description: End-to-end from code to production with per-tenant rate limiting
---

# Deploy & Rate Limit

Close the loop: per-tenant rate limits (not per-IP) + minimal CI/CD pipeline deployed to Vercel.

## Per-Tenant Rate Limiting

Rate limits prevent abuse and noisy-tenant problems (one tenant hammering API doesn't degrade others).

### Rate Limit Key: Organization ID

```typescript
// lib/rate-limit.ts
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(100, '1 m'), // 100 requests per minute
});

export async function checkRateLimit(organizationId: string) {
  // Key is org-specific, not IP-specific
  const { success, pending, limit, reset, remaining } = await ratelimit.limit(
    `org:${organizationId}`
  );

  return { success, pending, limit, reset, remaining };
}
```

### Middleware: Enforce Per-Tenant Limit

```typescript
// middleware.ts
import { auth } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';

export async function middleware(request: Request) {
  const session = await auth();

  if (!session?.user?.organizationId) {
    return NextResponse.next();
  }

  const orgId = session.user.organizationId;
  const { success } = await checkRateLimit(orgId);

  if (!success) {
    return Response.json(
      { error: 'Rate limit exceeded' },
      { status: 429 }
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*'], // Only rate limit API routes
};
```

### API Response Header

Tell clients how many requests remain:

```typescript
// app/api/invoices/route.ts
import { auth } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';

export async function GET(request: Request) {
  const session = await auth();
  const orgId = session.user.organizationId;

  const { success, remaining, reset } = await checkRateLimit(orgId);

  if (!success) {
    return Response.json(
      { error: 'Rate limit exceeded' },
      {
        status: 429,
        headers: {
          'Retry-After': String(reset),
        },
      }
    );
  }

  // Return list of invoices
  const invoices = await getInvoices(orgId);

  return Response.json(invoices, {
    headers: {
      'X-RateLimit-Remaining': String(remaining),
      'X-RateLimit-Reset': String(reset),
    },
  });
}
```

## Plan-Based Rate Limits

Different tier = different limits:

```typescript
// lib/rate-limit.ts
export async function checkRateLimitByPlan(
  organizationId: string,
  plan: 'free' | 'pro' | 'enterprise'
) {
  const limits = {
    free: 10,           // 10 requests/min
    pro: 100,           // 100 requests/min
    enterprise: 1000,   // 1000 requests/min
  };

  const requestsPerMinute = limits[plan];

  const ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(requestsPerMinute, '1 m'),
  });

  return ratelimit.limit(`org:${organizationId}`);
}
```

## CI/CD Pipeline: Deploy to Vercel

Minimal, composable workflow:

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy to Vercel

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      # 1. Checkout code
      - uses: actions/checkout@v4

      # 2. Setup Node
      - uses: actions/setup-node@v4
        with:
          node-version: '20'

      # 3. Install dependencies
      - run: npm ci

      # 4. Run tests
      - run: npm run test

      # 5. Run linter
      - run: npm run lint

      # 6. Build
      - run: npm run build

      # 7. Deploy to Vercel (PR preview)
      - if: github.event_name == 'pull_request'
        uses: vercel/action@v4
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}

      # 8. Deploy to Vercel (production)
      - if: github.event_name == 'push' && github.ref == 'refs/heads/main'
        uses: vercel/action@v4
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

### Environment Variables

```bash
# .env.production (in Vercel Project Settings)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
DATABASE_URL=postgresql://...
BETTER_AUTH_SECRET=<openssl rand -base64 32>
```

## Monitoring Deployment

```typescript
// lib/monitoring.ts
import { captureException } from '@sentry/nextjs';

export async function monitorRequest(
  fn: () => Promise<any>
) {
  try {
    return await fn();
  } catch (error) {
    // Send to Sentry for production alerts
    captureException(error, {
      tags: {
        environment: process.env.NODE_ENV,
      },
    });
    throw error;
  }
}
```

## Testing All Layers

```typescript
// __tests__/e2e.test.ts
import { signIn, createOrganization, addMember } from '@/lib/test-utils';

describe('End-to-End: Signup → Invite → Gating', () => {
  it('free plan cannot add >3 members', async () => {
    // 1. User signs up (Auth section)
    const user = await signIn('alice@example.com');

    // 2. Organization created with free plan (Auth + Payments)
    const org = await createOrganization(user.id, { plan: 'free' });

    // 3. Try to add 4 members (hits quota, Server Action)
    await expect(
      Promise.all([
        addMember(org.id, 'bob@example.com'),
        addMember(org.id, 'charlie@example.com'),
        addMember(org.id, 'diana@example.com'),
        addMember(org.id, 'eve@example.com'), // Should fail
      ])
    ).rejects.toThrow('Free plan limited to 3 members');

    // 4. Upgrade to Pro (Payments section)
    await stripe.subscriptions.create({
      customer: org.stripeCustomerId,
      items: [{ price: 'price_pro' }],
    });

    // 5. Now can add 4th member
    await addMember(org.id, 'eve@example.com');

    // 6. Rate limiting works (Rate Limit section)
    const requests = Array(101).fill(null).map(() =>
      fetch(`/api/invoices`, {
        headers: { Authorization: `Bearer ${user.token}` },
      })
    );

    const results = await Promise.all(requests);
    const failed = results.filter(r => r.status === 429);
    expect(failed.length).toBeGreaterThan(0);
  });
});
```

## Key Takeaways

✅ Rate limits are per-tenant (org ID), not per-IP  
✅ Plan tiers get different limits  
✅ Minimal CI/CD (test → lint → build → deploy)  
✅ Environment variables managed in Vercel  
✅ All layers compose: Auth + RLS + Payments + Limits  

## Avoided: Scope Creep

This capstone intentionally stops here. Future exercises could include:
- Audit logging (who changed what)
- Analytics (which features drive revenue)
- Custom webhook events
- Batch operations (invite 100 users)
- Export/import

These belong in separate sections or projects, not as a 5th page.

