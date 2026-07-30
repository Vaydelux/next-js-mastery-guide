---
sidebar_position: 1
title: Caching Strategies
---

# Caching Strategies

Dramatically improve performance by caching frequently accessed data.

## HTTP Caching

```typescript
export async function GET(request: Request) {
  const posts = await db.query('SELECT * FROM posts LIMIT 10');
  
  return Response.json(posts.rows, {
    headers: {
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      'CDN-Cache-Control': 'max-age=86400',
      'Content-Type': 'application/json'
    }
  });
}
```

Cache headers:
- `max-age=3600` - Cache for 1 hour in browser
- `s-maxage=86400` - Cache for 1 day on CDN
- `public` - Can be cached by any cache
- `private` - Only client-side cache
- `no-cache` - Validate before using

## Redis Caching

```typescript
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.REDIS_URL,
  token: process.env.REDIS_TOKEN,
});

export async function GET() {
  const cacheKey = 'posts:featured';
  
  // Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) {
    return Response.json(JSON.parse(cached));
  }
  
  // Fetch from database
  const posts = await db.query('SELECT * FROM posts WHERE featured = true');
  
  // Store in cache for 1 hour
  await redis.setex(cacheKey, 3600, JSON.stringify(posts.rows));
  
  return Response.json(posts.rows);
}
```

## Cache Invalidation

```typescript
// On create/update/delete, invalidate cache
export async function POST(request: Request) {
  const { title, content } = await request.json();
  
  // Create post
  const post = await db.query(
    'INSERT INTO posts (title, content) VALUES ($1, $2) RETURNING *',
    [title, content]
  );
  
  // Invalidate related caches
  await redis.del('posts:featured');
  await redis.del('posts:recent');
  await redis.del(`posts:author:${post.rows[0].author_id}`);
  
  return Response.json(post.rows[0]);
}
```

## Stale-While-Revalidate

```typescript
export async function GET() {
  const cacheKey = 'posts:all';
  
  try {
    // Try cache with short TTL
    const cached = await redis.get(cacheKey);
    if (cached) {
      return Response.json(JSON.parse(cached), {
        headers: {
          'Cache-Control': 'public, max-age=60, stale-while-revalidate=3600'
        }
      });
    }
  } catch (error) {
    console.error('Cache error:', error);
  }
  
  // Fetch fresh data
  const posts = await db.query('SELECT * FROM posts');
  await redis.setex(cacheKey, 3600, JSON.stringify(posts.rows));
  
  return Response.json(posts.rows);
}
```

## Query-Level Caching

```typescript
// Cache database query results
async function getCachedPosts(authorId: string) {
  const cacheKey = `author:${authorId}:posts`;
  const cached = await redis.get(cacheKey);
  
  if (cached) {
    return JSON.parse(cached);
  }
  
  const posts = await db.query(
    'SELECT * FROM posts WHERE author_id = $1',
    [authorId]
  );
  
  await redis.setex(cacheKey, 1800, JSON.stringify(posts.rows));
  return posts.rows;
}
```

## Cache Warming

```typescript
// Pre-populate cache on startup
export async function warmCache() {
  const posts = await db.query('SELECT * FROM posts WHERE featured = true');
  const redis = new Redis();
  
  await redis.setex(
    'posts:featured',
    86400,
    JSON.stringify(posts.rows)
  );
  
  console.log('Cache warmed');
}

// Call on application start
if (process.env.NODE_ENV === 'production') {
  warmCache().catch(console.error);
}
```

## Key Takeaways

✅ Cache at multiple levels (HTTP, database, application)  
✅ Set appropriate TTLs  
✅ Invalidate on mutations  
✅ Use stale-while-revalidate for resilience  

