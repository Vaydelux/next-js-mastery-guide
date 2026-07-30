---
sidebar_position: 1
title: Scaling & High Availability
---

# Scaling & High Availability

Design applications that scale to millions of users.

## Horizontal Scaling

```typescript
// Design stateless applications
// Use external storage for state (Redis, database)
// Load balance across multiple instances

const redis = new Redis();
const value = await redis.get('key');
```

## Database Connection Pooling

```typescript
const pool = new Pool({
  max: 20,           // Max connections
  idleTimeoutMillis: 30000,
});
```

## Key Takeaways

✅ Design stateless apps  
✅ Use connection pooling  
✅ Cache at CDN level  
✅ Shard data when needed  
