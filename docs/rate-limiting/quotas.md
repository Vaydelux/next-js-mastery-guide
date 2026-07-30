---
sidebar_position: 1
title: Rate Limiting & API Quotas
---

# Rate Limiting & API Quotas

Protect your application from abuse.

## Token Bucket

```typescript
import { Ratelimit } from '@upstash/ratelimit';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.tokenBucket(100, '1 h'),
});

export async function POST(request: Request) {
  const { success } = await ratelimit.limit(userId);
  
  if (!success) {
    return Response.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }
  
  // Process request
}
```

## Key Takeaways

✅ Implement rate limiting  
✅ Track quotas per user  
✅ Return helpful retry info  
