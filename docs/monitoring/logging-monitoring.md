---
sidebar_position: 1
title: Monitoring & Logging
---

# Monitoring & Logging

Track application health and diagnose issues in production.

## Structured Logging

```typescript
// lib/logger.ts
export class Logger {
  private context: string;
  
  constructor(context: string) {
    this.context = context;
  }
  
  info(message: string, data?: Record<string, any>) {
    console.log(JSON.stringify({
      level: 'INFO',
      context: this.context,
      message,
      timestamp: new Date().toISOString(),
      ...data
    }));
  }
  
  error(message: string, error?: Error, data?: Record<string, any>) {
    console.error(JSON.stringify({
      level: 'ERROR',
      context: this.context,
      message,
      error: error?.message,
      stack: error?.stack,
      timestamp: new Date().toISOString(),
      ...data
    }));
  }
  
  warn(message: string, data?: Record<string, any>) {
    console.warn(JSON.stringify({
      level: 'WARN',
      context: this.context,
      message,
      timestamp: new Date().toISOString(),
      ...data
    }));
  }
}

// Usage
const logger = new Logger('PostService');
logger.info('Fetching posts', { authorId: 123 });
logger.error('Failed to fetch posts', error, { authorId: 123 });
```

## Performance Monitoring

```typescript
// Monitor API response times
export async function GET(request: Request) {
  const startTime = Date.now();
  
  try {
    const posts = await db.query('SELECT * FROM posts');
    const duration = Date.now() - startTime;
    
    logger.info('Posts fetched', {
      count: posts.rows.length,
      duration_ms: duration
    });
    
    return Response.json(posts.rows);
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error('Failed to fetch posts', error as Error, {
      duration_ms: duration
    });
    
    throw error;
  }
}
```

## Error Tracking with Sentry

```typescript
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
});

export async function POST(request: Request) {
  try {
    const data = await request.json();
    return Response.json({ success: true });
  } catch (error) {
    Sentry.captureException(error, {
      tags: {
        section: 'api.posts',
        action: 'create'
      },
      extra: {
        userId: request.headers.get('x-user-id')
      }
    });
    
    throw error;
  }
}
```

## Database Query Monitoring

```typescript
// Track slow queries
export async function executeQuery(query: string, params: any[]) {
  const startTime = Date.now();
  
  try {
    const result = await db.query(query, params);
    const duration = Date.now() - startTime;
    
    if (duration > 1000) {
      logger.warn('Slow query detected', {
        query: query.substring(0, 100),
        duration_ms: duration,
        params: params.length
      });
    }
    
    return result;
  } catch (error) {
    logger.error('Query failed', error as Error, {
      query: query.substring(0, 100)
    });
    throw error;
  }
}
```

## Health Checks

```typescript
// app/api/health/route.ts
export async function GET() {
  try {
    // Check database
    await db.query('SELECT 1');
    
    // Check external services
    const cacheHealth = await redis.ping();
    
    return Response.json({
      status: 'healthy',
      database: 'ok',
      cache: cacheHealth ? 'ok' : 'degraded',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return Response.json(
      {
        status: 'unhealthy',
        error: (error as Error).message
      },
      { status: 503 }
    );
  }
}
```

## Key Takeaways

✅ Use structured logging  
✅ Monitor performance metrics  
✅ Track errors in production  
✅ Implement health checks  

