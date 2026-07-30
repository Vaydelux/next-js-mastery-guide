---
sidebar_position: 2
title: Feature Flags & Gradual Rollout
description: Decouple deployments from releases with flags - independent of subscription gating
---

# Feature Flags & Gradual Rollout

Release features gradually without deploying. Roll back instantly. Separate from subscription gating (they compose, don't merge).

## Why Flags ≠ Subscription Tiers

**Subscription tier** (from Capstone): "Can you access this?" (authorization)
**Feature flag**: "Should we show this?" (release strategy)

These are independent concerns:

```typescript
// Capstone pattern: subscription gating (app layer)
const canAccessProFeature = plan === 'pro' || plan === 'enterprise';

// Feature flag pattern: gradual rollout (independent)
const isFeatureRolledOut = await checkFeatureFlag('new_invoice_editor');

// They compose
export function InvoiceEditor() {
  if (!canAccessProFeature) {
    return <UpgradePrompt />;
  }

  if (!isFeatureRolledOut) {
    return <LegacyInvoiceEditor />;
  }

  return <NewInvoiceEditor />;
}
```

**Benefits:**
- Can roll out feature to free tier first (test at scale)
- Can disable new invoice editor while keeping Pro access intact
- Can flip a flag vs deploy if bug is found

## Minimal Flag Abstraction

Like analytics, build vendor-agnostic:

```typescript
// lib/flags.ts
export interface FlagContext {
  organizationId?: string;
  userId?: string;
  plan?: 'free' | 'pro' | 'enterprise';
  country?: string;
}

export async function checkFeatureFlag(
  flagName: string,
  context: FlagContext
): Promise<boolean> {
  // Implementation below
}
```

### In-Memory Flag with Percentage Rollout

```typescript
// lib/flags.ts
interface Flag {
  enabled: boolean;
  rolloutPercentage: number; // 0-100
  targetOrganizations?: string[];
  excludeOrganizations?: string[];
}

const FLAGS: Record<string, Flag> = {
  'new_invoice_editor': {
    enabled: true,
    rolloutPercentage: 25, // Roll out to 25% first
    targetOrganizations: [], // Override list
  },
  'bulk_invoice_import': {
    enabled: false,
    rolloutPercentage: 0, // Not ready yet
  },
  'custom_invoice_templates': {
    enabled: true,
    rolloutPercentage: 100, // Fully rolled out
    excludeOrganizations: ['org_legacy_system'], // Specific exclusion
  },
};

function hashOrganizationId(orgId: string): number {
  // Simple hash: consistent same org always hashes same way
  let hash = 0;
  for (let i = 0; i < orgId.length; i++) {
    hash = ((hash << 5) - hash) + orgId.charCodeAt(i);
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash) % 100;
}

export async function checkFeatureFlag(
  flagName: string,
  context: FlagContext
): Promise<boolean> {
  const flag = FLAGS[flagName];

  if (!flag) {
    // Unknown flag defaults to false (safe)
    return false;
  }

  if (!flag.enabled) {
    return false;
  }

  // Check exclusion list
  if (flag.excludeOrganizations?.includes(context.organizationId || '')) {
    return false;
  }

  // Check inclusion list (overrides percentage)
  if (flag.targetOrganizations?.includes(context.organizationId || '')) {
    return true;
  }

  // Percentage rollout: consistent hash so same org always gets same result
  if (context.organizationId) {
    const hash = hashOrganizationId(context.organizationId);
    return hash < flag.rolloutPercentage;
  }

  // Fall back to percentage for users without org context
  return Math.random() * 100 < flag.rolloutPercentage;
}
```

### Server Action with Flag Check

```typescript
// app/actions.ts
'use server';
import { auth } from '@/lib/auth';
import { checkFeatureFlag } from '@/lib/flags';
import { emitEvent } from '@/lib/analytics';

export async function useNewInvoiceEditor() {
  const session = await auth();

  const isAvailable = await checkFeatureFlag('new_invoice_editor', {
    organizationId: session.user.organizationId,
    plan: session.user.plan,
  });

  // Emit event for analytics (which flags are used?)
  await emitEvent('feature_gate_checked', {
    organizationId: session.user.organizationId,
    featureName: 'new_invoice_editor',
    available: isAvailable,
  });

  return isAvailable;
}
```

### Component Using Flags

```typescript
// app/invoices/page.tsx
'use client';
import { useActionState } from 'react';
import { useNewInvoiceEditor } from '@/app/actions';

export default function InvoicesPage() {
  const [isNewEditor, setIsNewEditor] = useActionState(
    async () => {
      const available = await useNewInvoiceEditor();
      return available;
    },
    false
  );

  return (
    <div>
      {isNewEditor ? <NewInvoiceEditor /> : <LegacyInvoiceEditor />}
    </div>
  );
}
```

## Kill-Switch Pattern: Rollback Without Deploy

If new feature breaks, disable it instantly:

```typescript
// lib/flags.ts
const FLAGS: Record<string, Flag> = {
  'new_invoice_editor': {
    enabled: false, // ← FLIP THIS TO DISABLE
    rolloutPercentage: 25,
  },
};

// To disable:
// 1. Edit this file
// 2. Update git
// 3. Redeploy (or use edge config if cached)
// 4. No need to rollback features or revert user deployments
```

### Using Vercel Edge Config (No Deploy Needed)

For true zero-deploy kill-switch:

```typescript
// lib/flags.ts
import { get } from '@vercel/edge-config';

export async function checkFeatureFlag(
  flagName: string,
  context: FlagContext
): Promise<boolean> {
  try {
    // Load flags from Edge Config (updated without deploy)
    const flags = await get('feature_flags');
    const flag = flags[flagName];

    if (!flag?.enabled) {
      return false;
    }

    // Rest of logic...
  } catch (error) {
    // Edge Config unavailable - fall back to safe defaults
    console.error('Flag check failed:', error);
    return false;
  }
}
```

```json
// .vercel/edge-config.json (stored in Vercel, not in repo)
{
  "feature_flags": {
    "new_invoice_editor": {
      "enabled": true,
      "rolloutPercentage": 25
    },
    "bulk_invoice_import": {
      "enabled": false,
      "rolloutPercentage": 0
    }
  }
}
```

Update flags instantly via Vercel dashboard (no deploy, no git commit).

## Flags + Subscription Tier (From Capstone)

Compose both gating mechanisms:

```typescript
// app/invoice-editor/page.tsx - Server Component
import { auth } from '@/lib/auth';
import { checkFeatureFlag } from '@/lib/flags';

export default async function InvoiceEditorPage() {
  const session = await auth();

  // Check subscription tier (from Capstone section)
  const canAccessProFeature = session.user.plan === 'pro' || session.user.plan === 'enterprise';

  if (!canAccessProFeature) {
    return <UpgradePrompt />;
  }

  // Check feature flag (this section)
  const isFeatureAvailable = await checkFeatureFlag('new_invoice_editor', {
    organizationId: session.user.organizationId,
    plan: session.user.plan,
  });

  if (!isFeatureAvailable) {
    return <LegacyInvoiceEditor />;
  }

  return <NewInvoiceEditor />;
}
```

Both gates are independent:
- Can disable feature flag while keeping Pro access intact
- Can roll out feature to free tier (testing)
- Either gate failing hides the feature

## Testing Flags

```typescript
// __tests__/flags.test.ts
import { checkFeatureFlag } from '@/lib/flags';

describe('Feature Flags', () => {
  it('respects rollout percentage', async () => {
    const results = [];

    for (let i = 0; i < 100; i++) {
      const result = await checkFeatureFlag('test_flag_25', {
        organizationId: `org_${i}`,
      });
      results.push(result);
    }

    const enabled = results.filter(Boolean).length;
    // Expect ~25 out of 100 (with some variance)
    expect(enabled).toBeGreaterThan(15);
    expect(enabled).toBeLessThan(35);
  });

  it('includes override list', async () => {
    const result = await checkFeatureFlag('custom_flag', {
      organizationId: 'org_internal_team', // In targetOrganizations
    });
    expect(result).toBe(true);
  });

  it('excludes from exclusion list', async () => {
    const result = await checkFeatureFlag('custom_flag', {
      organizationId: 'org_legacy_system', // In excludeOrganizations
    });
    expect(result).toBe(false);
  });
});
```

## Key Takeaways

✅ Flags and subscription tiers are separate concerns (don't merge)  
✅ Flags enable gradual rollout (percentage-based)  
✅ Kill-switch pattern: disable flag, no deploy needed  
✅ In-memory flags with consistent hash (same org, same result)  
✅ Emit flag checks as events (analytics)  
✅ Compose: subscription check → flag check → feature render  

