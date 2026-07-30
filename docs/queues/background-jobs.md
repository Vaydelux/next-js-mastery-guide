---
sidebar_position: 1
title: Background Jobs & Message Queues
---

# Background Jobs & Message Queues

Process heavy tasks asynchronously without blocking user requests.

## What Are Background Jobs?

Long-running tasks that should execute outside the request-response cycle:
- Sending emails
- Generating reports
- Processing images
- Batch operations
- Webhooks

## Using Upstash for Queues

```typescript
// app/api/send-email/route.ts
import { Client } from '@upstash/qstash';

const client = new Client({
  token: process.env.QSTASH_TOKEN,
});

export async function POST(request: Request) {
  const { userId, email } = await request.json();
  
  // Add to queue instead of sending directly
  const messageId = await client.publish({
    api: {
      name: 'email',
      url: 'https://yourapp.com/api/jobs/send-email',
      method: 'POST'
    },
    body: { userId, email }
  });
  
  return Response.json({ queued: true, messageId });
}
```

## Job Processing

```typescript
// app/api/jobs/send-email/route.ts
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

export async function POST(request: Request) {
  try {
    const { userId, email } = await request.json();
    
    // Fetch user data
    const user = await db.query(
      'SELECT name FROM users WHERE id = $1',
      [userId]
    );
    
    // Send email
    await transporter.sendMail({
      from: 'noreply@app.com',
      to: email,
      subject: 'Welcome!',
      html: `<h1>Welcome ${user.rows[0].name}!</h1>`
    });
    
    return Response.json({ sent: true });
  } catch (error) {
    console.error('Email job failed:', error);
    throw error; // Upstash will retry
  }
}
```

## Retry Logic

```typescript
// Jobs automatically retry on failure
// Configure retry strategy
const messageId = await client.publish({
  api: {
    name: 'email',
    url: 'https://yourapp.com/api/jobs/send-email',
    method: 'POST'
  },
  body: { userId, email },
  retries: 5,        // Retry up to 5 times
  delay: 60,         // Delay before first retry (seconds)
  notBefore: Date.now() + 3600000  // Schedule for 1 hour later
});
```

## Scheduled Jobs

```typescript
// Run job at specific time
const messageId = await client.publish({
  api: {
    name: 'cleanup',
    url: 'https://yourapp.com/api/jobs/cleanup',
    method: 'POST'
  },
  body: {},
  notBefore: new Date('2024-12-25T00:00:00Z')
});

// Or recurring schedule (cron)
await client.schedulePublish({
  api: {
    name: 'daily-report',
    url: 'https://yourapp.com/api/jobs/daily-report',
    method: 'POST'
  },
  body: {},
  cron: '0 9 * * *'  // Daily at 9 AM
});
```

## Error Handling

```typescript
export async function POST(request: Request) {
  const { userId } = await request.json();
  
  try {
    const user = await db.query(
      'SELECT * FROM users WHERE id = $1',
      [userId]
    );
    
    if (!user.rows[0]) {
      throw new Error(`User ${userId} not found`);
    }
    
    // Process...
    
  } catch (error) {
    // Log error
    await logError({
      job: 'send-email',
      userId,
      error: error.message,
      timestamp: new Date()
    });
    
    // Throw to trigger retry
    throw error;
  }
}
```

## Key Takeaways

✅ Use queues for long-running tasks  
✅ Implement retry logic  
✅ Schedule jobs for future execution  
✅ Handle errors gracefully  

