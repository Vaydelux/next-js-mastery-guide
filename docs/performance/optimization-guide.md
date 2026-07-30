---
sidebar_position: 1
title: Performance Optimization Guide
---

# Performance Optimization

Building fast applications that users love.

## Core Web Vitals

Google's key metrics for page performance:

### 1. Largest Contentful Paint (LCP) - 2.5s or less
Time to render largest visible element.

```javascript
// Measure LCP
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    console.log('LCP:', entry.renderTime || entry.loadTime);
  }
}).observe({ entryTypes: ['largest-contentful-paint'] });

// Optimize LCP
// - Compress images
// - Preload critical resources
// - Minimize render-blocking JavaScript
```

### 2. First Input Delay (FID) - 100ms or less
Time from user input to response.

```javascript
// Measure FID
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    console.log('FID:', entry.processingDuration);
  }
}).observe({ entryTypes: ['first-input'] });

// Optimize FID
// - Break up long tasks
// - Use Web Workers
// - Defer non-critical code
```

### 3. Cumulative Layout Shift (CLS) - 0.1 or less
Unexpected layout changes during page load.

```css
/* Prevent layout shift - reserve space */
.image-container {
  position: relative;
  width: 100%;
  padding-bottom: 66.67%; /* 3:2 aspect ratio */
}

.image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
```

## Frontend Performance

### Image Optimization

```html
<!-- Use Next.js Image for automatic optimization -->
<Image
  src="/hero.jpg"
  alt="Hero"
  width={1200}
  height={600}
  priority={true}  <!-- For above-fold images -->
  sizes="(max-width: 768px) 100vw, 50vw"
/>

<!-- Or responsive images -->
<img
  src="/hero.jpg"
  srcset="/hero-small.jpg 480w, /hero-large.jpg 1200w"
  sizes="(max-width: 768px) 100vw, 50vw"
  alt="Hero"
/>

<!-- Use modern formats -->
<picture>
  <source srcset="/hero.webp" type="image/webp">
  <img src="/hero.jpg" alt="Hero">
</picture>
```

### Code Splitting

```javascript
// Route-based splitting
import dynamic from 'next/dynamic';

const AdminPanel = dynamic(() => import('./AdminPanel'), {
  loading: () => <p>Loading...</p>
});

// Component-based splitting
const HeavyComponent = dynamic(() => import('./HeavyComponent'));

// No SSR for client-only components
const MapComponent = dynamic(() => import('./Map'), {
  ssr: false
});
```

### Lazy Loading

```javascript
// Intersection Observer for lazy loading
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const img = entry.target;
      img.src = img.dataset.src;
      observer.unobserve(img);
    }
  });
});

document.querySelectorAll('img[data-src]').forEach(img => {
  observer.observe(img);
});

// With HTML
<img data-src="/image.jpg" src="/placeholder.jpg" alt="">
```

### JavaScript Optimization

```html
<!-- Bad - render-blocking script -->
<script src="/app.js"></script>

<!-- Good - async (download in parallel) -->
<script async src="/app.js"></script>

<!-- Better - defer (execute after HTML) -->
<script defer src="/app.js"></script>

<!-- Best - module (parallel + defer) -->
<script type="module" src="/app.js"></script>
```

### CSS Optimization

```css
/* Extract critical CSS */
<style>
  /* Critical CSS inline for above-fold content */
  body { font-family: sans-serif; }
  .header { background: blue; }
</style>

<!-- Load rest asynchronously -->
<link rel="preload" href="/styles.css" as="style">
<link rel="stylesheet" href="/styles.css">
```

## Database Performance

### Query Optimization

```sql
-- Slow query - table scan
SELECT * FROM posts WHERE title LIKE '%javascript%';

-- Fast - with index
CREATE INDEX idx_posts_title ON posts(title);
SELECT * FROM posts WHERE title ILIKE '%javascript%';

-- Better - use full-text search
CREATE INDEX idx_posts_fts ON posts USING gin(to_tsvector('english', title || ' ' || content));
SELECT * FROM posts WHERE to_tsvector('english', content) @@ to_tsquery('english', 'javascript');

-- Avoid SELECT * - fetch only needed columns
-- Bad
SELECT * FROM posts;

-- Good
SELECT id, title, created_at FROM posts;
```

### Connection Pooling

```javascript
// With Neon
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,  // Maximum connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Reuse connections
const client = await pool.connect();
try {
  const result = await client.query('SELECT * FROM posts');
} finally {
  client.release();
}
```

### N+1 Query Problem

```javascript
// Bad - N+1 queries
const posts = await db.query('SELECT * FROM posts');
for (const post of posts) {
  post.author = await db.query('SELECT * FROM users WHERE id = $1', [post.author_id]);
}
// 1 + N queries!

// Good - JOIN
const posts = await db.query(`
  SELECT p.*, u.name as author_name
  FROM posts p
  JOIN users u ON p.author_id = u.id
`);

// Or batch load
const posts = await db.query('SELECT * FROM posts');
const authorIds = posts.map(p => p.author_id);
const authors = await db.query('SELECT * FROM users WHERE id = ANY($1)', [authorIds]);

const authorMap = new Map(authors.map(a => [a.id, a]));
posts.forEach(p => p.author = authorMap.get(p.author_id));
```

## Caching Strategies

### Browser Caching

```javascript
// app/api/posts/route.ts
export async function GET(request) {
  return Response.json(data, {
    headers: {
      'Cache-Control': 'public, max-age=3600',  // 1 hour
    }
  });
}
```

### Server-Side Caching

```javascript
// With Redis
import { redis } from '@/lib/redis';

export async function getPosts() {
  const cached = await redis.get('posts');
  if (cached) return JSON.parse(cached);
  
  const posts = await db.query('SELECT * FROM posts');
  await redis.set('posts', JSON.stringify(posts), 'EX', 3600);
  return posts;
}
```

### Next.js Data Cache

```typescript
// Automatic caching with fetch
export default async function Page() {
  const data = await fetch('https://api.example.com/data', {
    next: { revalidate: 60 }  // Cache for 60 seconds
  });
  return <div>{data}</div>;
}

// Revalidate on-demand
import { revalidateTag } from 'next/cache';

export async function updatePost(id) {
  await db.update('posts', { ... });
  revalidateTag('posts');  // Invalidate cache
}
```

## API Performance

### Pagination

```javascript
// app/api/posts/route.ts
export async function GET(request) {
  const url = new URL(request.url);
  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = 20;
  const offset = (page - 1) * limit;
  
  const posts = await db.query(
    'SELECT * FROM posts LIMIT $1 OFFSET $2',
    [limit, offset]
  );
  
  const total = await db.query('SELECT COUNT(*) FROM posts');
  
  return Response.json({
    data: posts,
    pagination: {
      page,
      limit,
      total: total.rows[0].count,
      pages: Math.ceil(total.rows[0].count / limit)
    }
  });
}
```

### Compression

```javascript
// Enable gzip compression
// In next.config.js
export default {
  compress: true,  // Default: true
};

// Or manually with Node
import compression from 'compression';
app.use(compression());
```

### Rate Limiting

```javascript
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1 h'),  // 10 requests per hour
});

export async function GET(request) {
  const identifier = request.headers.get('x-forwarded-for');
  const { success } = await ratelimit.limit(identifier);
  
  if (!success) {
    return new Response('Too many requests', { status: 429 });
  }
  
  return Response.json({ data: 'Success' });
}
```

## Monitoring & Profiling

### Performance API

```javascript
// Measure custom metrics
performance.mark('operation-start');

await expensiveOperation();

performance.mark('operation-end');
performance.measure('operation', 'operation-start', 'operation-end');

const measure = performance.getEntriesByName('operation')[0];
console.log('Duration:', measure.duration, 'ms');
```

### Lighthouse CI

```json
// lighthouserc.json
{
  "ci": {
    "collect": {
      "url": ["http://localhost:3000/"],
      "numberOfRuns": 5
    },
    "upload": {
      "target": "temporary-public-storage"
    },
    "assert": {
      "preset": "lighthouse:recommended",
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.9 }]
      }
    }
  }
}
```

## Common Performance Issues

1. **Large bundles** - Code split and lazy load
2. **Unoptimized images** - Use next/image
3. **Missing indexes** - Profile queries
4. **N+1 queries** - Use JOINs or batch loading
5. **No caching** - Implement caching strategy
6. **Layout thrashing** - Batch DOM reads/writes
7. **Memory leaks** - Clean up event listeners

## Optimization Checklist

- [ ] Core Web Vitals >= 90
- [ ] LCP < 2.5s
- [ ] FID < 100ms
- [ ] CLS < 0.1
- [ ] Images optimized
- [ ] Code split at routes
- [ ] Lazy load non-critical
- [ ] Database indexes
- [ ] Caching implemented
- [ ] Compression enabled
- [ ] Rate limiting added
- [ ] Monitoring in place

## Next Steps

Learn [Advanced Performance](./advanced) for production optimization.
