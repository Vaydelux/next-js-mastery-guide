---
sidebar_position: 2
title: Schema & RLS Implementation
description: Implement Row-Level Security policies to enforce tenant isolation
---

# Schema & RLS Implementation

Build the database layer that prevents tenant data leaks, regardless of application bugs.

## RLS Policies: The Guard Rails

RLS intercepts every query and filters based on the current user/tenant context. A malicious or buggy query can't violate policies.

### Enable RLS on Tables

```sql
-- Enable RLS on invoicing app tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
```

### Policy: Organizations - Users Can See Their Own

```sql
CREATE POLICY "Users can see their own organization" ON organizations
  FOR SELECT
  USING (
    id IN (
      SELECT organization_id FROM members
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users cannot update other orgs" ON organizations
  FOR UPDATE
  USING (
    id IN (
      SELECT organization_id FROM members
      WHERE user_id = auth.uid()
    )
  );
```

### Policy: Members - Organization Isolation

```sql
CREATE POLICY "Users can see members in their org" ON members
  FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM members
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Only org members can update" ON members
  FOR UPDATE
  USING (
    organization_id IN (
      SELECT organization_id FROM members
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Owners can add members" ON members
  FOR INSERT
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM members
      WHERE user_id = auth.uid() AND role = 'owner'
    )
  );
```

### Policy: Invoices - Tenant Isolation

```sql
-- SELECT: users see invoices from their organization
CREATE POLICY "Users see invoices in their org" ON invoices
  FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM members
      WHERE user_id = auth.uid()
    )
  );

-- INSERT: users create invoices in their organization
CREATE POLICY "Users can create invoices in their org" ON invoices
  FOR INSERT
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM members
      WHERE user_id = auth.uid()
    )
  );

-- UPDATE: users modify their own org's invoices
CREATE POLICY "Users can update their org's invoices" ON invoices
  FOR UPDATE
  USING (
    organization_id IN (
      SELECT organization_id FROM members
      WHERE user_id = auth.uid()
    )
  );

-- DELETE: only admins delete
CREATE POLICY "Admins can delete invoices" ON invoices
  FOR DELETE
  USING (
    organization_id IN (
      SELECT organization_id FROM members
      WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    )
  );
```

### Policy: Clients - Org-Scoped

```sql
CREATE POLICY "Users see clients in their org" ON clients
  FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM members
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create clients in their org" ON clients
  FOR INSERT
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM members
      WHERE user_id = auth.uid()
    )
  );
```

## Per-Request Tenant Context

Each request sets the tenant context at the database layer.

### Middleware: Extract Organization from Session

```typescript
// middleware.ts
import { auth } from '@/lib/auth';

export async function middleware(request: Request) {
  // Session includes organizationId from JWT
  const session = await auth();

  if (session?.user?.organizationId) {
    // Store in request context (Vercel KV or request object)
    request.headers.set('x-organization-id', session.user.organizationId);
  }

  return NextResponse.next({ request });
}
```

### Database Wrapper: SET LOCAL

```typescript
// lib/db.ts
import { neon } from '@neontech/serverless';

const db = neon(process.env.DATABASE_URL);

export async function withTenantContext<T>(
  organizationId: string,
  fn: () => Promise<T>
): Promise<T> {
  const client = await db.client();

  try {
    // Start transaction
    await client.query('BEGIN');

    // Set tenant context for all queries in this transaction
    await client.query(
      'SET LOCAL app.current_tenant_id = $1::uuid',
      [organizationId]
    );

    // Execute queries (RLS policies use app.current_tenant_id)
    const result = await fn();

    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}
```

### Server Action with Tenant Context

```typescript
// app/actions.ts
'use server';
import { auth } from '@/lib/auth';
import { withTenantContext } from '@/lib/db';
import { db } from '@/lib/db';

export async function createInvoice(
  clientId: string,
  amount: number,
  dueDate: Date
) {
  const session = await auth();
  
  if (!session?.user?.organizationId) {
    throw new Error('No organization context');
  }

  return withTenantContext(
    session.user.organizationId,
    async () => {
      // This query is automatically filtered by RLS
      const invoice = await db.query(
        `INSERT INTO invoices (organization_id, client_id, amount, due_date, status)
         VALUES (
           $1,
           $2,
           $3,
           $4,
           'draft'
         )
         RETURNING *`,
        [
          session.user.organizationId,
          clientId,
          amount,
          dueDate,
        ]
      );

      return invoice.rows[0];
    }
  );
}
```

## Safe Migration Pattern

Add tenant-scoped tables without data leaks.

```typescript
// migrations/001_add_invoices_table.sql
-- 1. Create table
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id),
  client_id UUID NOT NULL REFERENCES clients(id),
  amount INT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 2. Create index on organization_id (query optimization)
CREATE INDEX idx_invoices_org_id ON invoices(organization_id);

-- 3. Enable RLS
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- 4. Add RLS policy
CREATE POLICY "org_isolation" ON invoices
  FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM members
      WHERE user_id = auth.uid()
    )
  );
```

## Testing RLS Policies

```typescript
// __tests__/rls.test.ts
import { neon } from '@neontech/serverless';

describe('RLS Policies', () => {
  it('user_a cannot see user_b invoices', async () => {
    const db = neon(process.env.DATABASE_URL);

    // User A's invoice
    await db('SET LOCAL app.current_tenant_id = $1', ['org_a']);
    const invoiceA = await db(
      'INSERT INTO invoices (...) VALUES (...) RETURNING id'
    );

    // User B tries to read
    await db('SET LOCAL app.current_tenant_id = $1', ['org_b']);
    const invoices = await db('SELECT * FROM invoices WHERE id = $1', [invoiceA.id]);

    expect(invoices.rows).toHaveLength(0); // RLS blocked it
  });

  it('admin can update members', async () => {
    // User with role=admin can update
    // User with role=member cannot
  });
});
```

## Key Takeaways

✅ RLS policies are the enforcement layer (not app-layer filtering)  
✅ SET LOCAL in transaction sets tenant context for all queries  
✅ Forgotten WHERE clauses can't leak data  
✅ Every table mutation must have a policy  
✅ Test RLS with multiple tenant contexts  

