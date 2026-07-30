---
sidebar_position: 1
title: Architecture & Tenancy Decision
description: Multi-tenant SaaS architecture - picking the right isolation strategy
---

# Architecture & Tenancy Decision

Build a multi-tenant invoicing app: one codebase, many organizations, isolated data at the database layer.

## Domain: Multi-Tenant Invoicing

**What we're building:**
- Organizations: companies using the app
- Members: people within organizations
- Invoices: documents issued by organizations
- Clients: recipients of invoices

**The tenancy problem:**
One application, many organizations. Each organization's data must be completely isolated (can't accidentally query another org's invoices).

## Three Tenancy Strategies

### 1. Shared Schema + Row-Level Security (RLS) ✅ Recommended

One database, one schema. Isolation enforced at the database layer via Postgres RLS policies.

**Pros:**
- Simplest operational model (one database to manage)
- Scaling: add tenants instantly
- Cost efficient: shared compute
- RLS prevents application bugs from leaking data
- Easier migrations (one schema version)

**Cons:**
- Tenant isolation depends on database enforcement
- Single database becomes bottleneck at extreme scale (100k+ tenants)

**Best for:** Most SaaS (< 10k concurrent tenants)

### 2. Schema-per-Tenant

Multiple schemas in one database, each schema is one tenant.

**Pros:**
- Stronger blast radius (one tenant's schema corruption doesn't affect others)

**Cons:**
- Migration complexity (migrate all N schemas)
- Connection pooling overhead
- Operational burden (track N schemas)

**Best for:** Mid-scale with regulatory isolation needs

### 3. Database-per-Tenant

Separate database instance per tenant.

**Pros:**
- Complete isolation
- Can use different database versions per tenant

**Cons:**
- Massive operational overhead
- Connection pooling nightmare
- Cost explosion
- Migration complexity (N databases)

**Best for:** Extremely high-value tenants needing custom deployments

---

## Decision: Shared Schema + RLS

We'll use **shared schema with RLS** because:

1. It actually requires teaching (schemas 2 & 3 are mostly ops decisions)
2. It's the right choice for most SaaS
3. RLS enforcement is where the real architecture happens

### ERD: Invoicing App

```
organizations
  ├─ id (PK)
  ├─ name
  ├─ created_at
  └─ tenant_id (same as id - logical owner)

members
  ├─ id (PK)
  ├─ organization_id (FK) ← tenant_id
  ├─ user_id (FK to auth.users)
  └─ role (owner, admin, member)

invoices
  ├─ id (PK)
  ├─ organization_id (FK) ← tenant_id
  ├─ client_id (FK)
  ├─ amount
  ├─ status (draft, sent, paid)
  └─ created_at

clients
  ├─ id (PK)
  ├─ organization_id (FK) ← tenant_id
  ├─ name
  └─ email
```

**Key pattern:** Every table has `organization_id` linking to the tenant. RLS policies filter on `organization_id`.

## Session Tenant Context

How does the database know which tenant is making the request?

### Pattern: JWT Claim → Request Context → Query

```typescript
// 1. JWT contains tenant claim
// Payload after decode:
{
  sub: 'user_123',
  organization_id: 'org_456',
  aud: 'authenticated',
  iat: 1234567890
}

// 2. Server Action or API route reads from session
import { auth } from '@/lib/auth';

export async function getUserInvoices() {
  const session = await auth();
  
  if (!session?.user?.organizationId) {
    throw new Error('No tenant context');
  }

  const organizationId = session.user.organizationId;
  
  // 3. Pass tenant_id to database
  const invoices = await db.query(
    'SELECT * FROM invoices WHERE organization_id = $1',
    [organizationId]
  );

  return invoices;
}
```

### Better Pattern: SET LOCAL in Transaction

The database enforces the tenant context:

```typescript
// lib/db.ts
export async function queryWithTenant(
  sql: string,
  params: any[],
  organizationId: string
) {
  return db.query('BEGIN');
  
  // Set tenant context at database layer
  await db.query('SET LOCAL app.current_tenant_id = $1', [organizationId]);
  
  // Query inherits context
  const result = await db.query(sql, params);
  
  await db.query('COMMIT');
  
  return result;
}

// Usage
export async function getUserInvoices() {
  const session = await auth();
  const organizationId = session.user.organizationId;

  // RLS policies automatically filter by app.current_tenant_id
  return queryWithTenant(
    'SELECT * FROM invoices',
    [],
    organizationId
  );
}
```

**Benefit:** If you forget to filter by `organization_id` in your SQL, the database still prevents the query from accessing another tenant's data.

## Tenant in Next.js Session

```typescript
// lib/auth.ts (Better Auth configuration)
import { betterAuth } from 'better-auth';

export const auth = betterAuth({
  database: getConnection(),
  secret: process.env.BETTER_AUTH_SECRET,
  
  plugins: [
    // Custom plugin to add organization context
  ],
});

// After auth, session includes:
session.user = {
  id: 'user_123',
  email: 'alice@org1.com',
  organizationId: 'org_abc123', // ← Tenant context
  role: 'owner',
};
```

## User + Organization Relationship

```sql
-- members table: who belongs to which org
CREATE TABLE members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id),
  user_id UUID NOT NULL REFERENCES auth_user(id),
  role TEXT NOT NULL DEFAULT 'member', -- owner, admin, member
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(organization_id, user_id)
);

-- When user logs in:
-- 1. Authenticate via email/password
-- 2. Query: SELECT organization_id FROM members WHERE user_id = $1
-- 3. If multiple orgs: show org picker
-- 4. Set organizationId in session
-- 5. RLS policies filter by organizationId
```

## Multi-Org Session Handling

User can belong to multiple organizations (common pattern):

```typescript
// app/auth/callback/route.ts - After successful login
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

export async function handleAuthCallback(user: any) {
  // Find organizations user belongs to
  const memberships = await db.query(
    'SELECT organization_id FROM members WHERE user_id = $1',
    [user.id]
  );

  if (memberships.rows.length === 0) {
    // New user: create personal org
    const org = await db.query(
      'INSERT INTO organizations (name) VALUES ($1) RETURNING id',
      [`${user.email}'s Organization`]
    );

    await db.query(
      'INSERT INTO members (organization_id, user_id, role) VALUES ($1, $2, $3)',
      [org.rows[0].id, user.id, 'owner']
    );

    return { organizationId: org.rows[0].id };
  }

  if (memberships.rows.length === 1) {
    // Single org: auto-select
    return { organizationId: memberships.rows[0].organization_id };
  }

  // Multiple orgs: user picks one (store in session)
  return { organizationId: null, memberships: memberships.rows };
}
```

## Key Takeaways

✅ Shared schema + RLS is the right default for SaaS  
✅ Every table has organization_id linking to tenant  
✅ Tenant context flows: JWT claim → session → SET LOCAL → RLS  
✅ Database enforces isolation (not just app layer)  
✅ Forgotten filters don't leak data  

