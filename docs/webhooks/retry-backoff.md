---
sidebar_position: 2
title: Implementing Retry & Backoff Logic
description: Build reliable webhook handling with exponential backoff
---

# Implementing Retry & Backoff Logic

When external services can't reach your webhook, build in smart retries and fallbacks.

## Exponential Backoff Algorithm

Your webhook endpoint should handle retries, but you also need to retry from your side.

```typescript
// lib/retry.ts
export interface RetryConfig {
  maxAttempts: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxAttempts: 5,
  initialDelayMs: 1000,      // Start at 1 second
  maxDelayMs: 300000,         // Cap at 5 minutes
  backoffMultiplier: 2,       // Double each time
};

export function getDelayMs(
  attempt: number,
  config: RetryConfig = DEFAULT_RETRY_CONFIG
): number {
  // Calculate exponential delay
  const delay = config.initialDelayMs * Math.pow(config.backoffMultiplier, attempt);
  
  // Cap at maxDelay and add jitter to prevent thundering herd
  const capped = Math.min(delay, config.maxDelayMs);
  const jitter = Math.random() * (capped * 0.1); // ±10% variation
  
  return capped + jitter;
}

export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  config: RetryConfig = DEFAULT_RETRY_CONFIG
): Promise<T> {
  for (let attempt = 0; attempt < config.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === config.maxAttempts - 1) {
        // Last attempt failed
        throw error;
      }

      const delayMs = getDelayMs(attempt, config);
      console.log(
        `Attempt ${attempt + 1} failed. Retrying in ${delayMs}ms`,
        error
      );

      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }

  throw new Error('Exhausted all retry attempts');
}
```

### Using Retry Helper

```typescript
// Send webhook to external service
export async function sendWebhook(eventId: string, payload: any) {
  return retryWithBackoff(async () => {
    const response = await fetch('https://external-service.com/webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
  }, {
    maxAttempts: 5,
    initialDelayMs: 1000,
    maxDelayMs: 300000,
    backoffMultiplier: 2,
  });
}
```

## Retry Queue with Persistence

For critical operations, persist retry attempts:

```typescript
// Database schema
CREATE TABLE webhook_retries (
  id SERIAL PRIMARY KEY,
  external_service VARCHAR(100),
  event_id VARCHAR(255),
  payload JSONB,
  attempt_count INT DEFAULT 0,
  max_attempts INT DEFAULT 5,
  next_retry_at TIMESTAMP,
  last_error TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(external_service, event_id)
);

// Process retries periodically
export async function processRetryQueue() {
  // Find events that need retry
  const retries = await db.query(
    `SELECT * FROM webhook_retries 
     WHERE next_retry_at <= NOW()
     AND attempt_count < max_attempts
     ORDER BY next_retry_at ASC
     LIMIT 100`
  );

  for (const retry of retries.rows) {
    try {
      // Attempt to send
      await sendWebhookToService(
        retry.external_service,
        retry.payload
      );

      // Success: remove from queue
      await db.query(
        'DELETE FROM webhook_retries WHERE id = $1',
        [retry.id]
      );

      console.log(`Webhook sent successfully: ${retry.event_id}`);
    } catch (error) {
      // Calculate next retry
      const nextDelay = getDelayMs(retry.attempt_count);
      const nextRetryAt = new Date(Date.now() + nextDelay);

      // Update retry record
      await db.query(
        `UPDATE webhook_retries 
         SET attempt_count = attempt_count + 1,
             last_error = $1,
             next_retry_at = $2,
             updated_at = NOW()
         WHERE id = $3`,
        [error instanceof Error ? error.message : 'Unknown error', nextRetryAt, retry.id]
      );

      console.error(`Retry ${retry.attempt_count + 1} failed:`, error);

      // Alert if exhausted retries
      if (retry.attempt_count + 1 >= retry.max_attempts) {
        await alertCritical(
          `Webhook exhausted retries: ${retry.event_id}`,
          { retry }
        );
      }
    }
  }
}

// Schedule retry processing
// In production, use a background job scheduler like node-cron or Vercel Cron
```

## Circuit Breaker Pattern

Stop retrying if a service is permanently down:

```typescript
// lib/circuit-breaker.ts
interface CircuitBreakerState {
  status: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  failureCount: number;
  lastFailureTime: number | null;
  successCount: number;
}

const circuitStates = new Map<string, CircuitBreakerState>();

export async function callWithCircuitBreaker<T>(
  serviceName: string,
  fn: () => Promise<T>,
  options: {
    failureThreshold?: number;
    successThreshold?: number;
    timeout?: number;
  } = {}
): Promise<T> {
  const {
    failureThreshold = 5,
    successThreshold = 2,
    timeout = 30000,
  } = options;

  let state = circuitStates.get(serviceName) || {
    status: 'CLOSED',
    failureCount: 0,
    lastFailureTime: null,
    successCount: 0,
  };

  // Check if should recover from OPEN state
  if (state.status === 'OPEN') {
    const timeSinceLastFailure = Date.now() - (state.lastFailureTime || 0);
    const recoveryTimeout = 60000; // 1 minute

    if (timeSinceLastFailure > recoveryTimeout) {
      console.log(`Circuit breaker: ${serviceName} attempting recovery`);
      state = { ...state, status: 'HALF_OPEN', successCount: 0 };
    } else {
      throw new Error(
        `Circuit breaker: ${serviceName} is OPEN. Service unavailable.`
      );
    }
  }

  try {
    // Execute with timeout
    const result = await Promise.race([
      fn(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Timeout')), timeout)
      ),
    ]);

    // Success
    if (state.status === 'HALF_OPEN') {
      state.successCount++;

      if (state.successCount >= successThreshold) {
        console.log(`Circuit breaker: ${serviceName} recovered`);
        state = {
          status: 'CLOSED',
          failureCount: 0,
          lastFailureTime: null,
          successCount: 0,
        };
      }
    } else if (state.status === 'CLOSED') {
      state.failureCount = 0;
    }

    circuitStates.set(serviceName, state);
    return result as T;
  } catch (error) {
    state.failureCount++;
    state.lastFailureTime = Date.now();

    if (state.failureCount >= failureThreshold && state.status !== 'OPEN') {
      console.error(
        `Circuit breaker: ${serviceName} opened after ${state.failureCount} failures`
      );
      state.status = 'OPEN';
    }

    circuitStates.set(serviceName, state);
    throw error;
  }
}
```

### Using Circuit Breaker

```typescript
export async function sendWebhookWithCircuitBreaker(
  serviceName: string,
  payload: any
) {
  return callWithCircuitBreaker(
    serviceName,
    async () => {
      const response = await fetch(
        `https://${serviceName}.com/webhook`,
        { method: 'POST', body: JSON.stringify(payload) }
      );

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    },
    {
      failureThreshold: 5,
      successThreshold: 2,
      timeout: 30000,
    }
  );
}
```

## Dead Letter Queue

Store failed events for manual inspection:

```typescript
// Database schema
CREATE TABLE dead_letter_queue (
  id SERIAL PRIMARY KEY,
  service_name VARCHAR(100),
  event_type VARCHAR(100),
  payload JSONB,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  reviewed_at TIMESTAMP,
  resolution TEXT
);

export async function moveToDeadLetterQueue(
  service: string,
  eventType: string,
  payload: any,
  error: Error
) {
  await db.query(
    `INSERT INTO dead_letter_queue 
     (service_name, event_type, payload, error_message)
     VALUES ($1, $2, $3, $4)`,
    [service, eventType, JSON.stringify(payload), error.message]
  );

  // Alert operations team
  await slack.send({
    channel: '#critical-alerts',
    text: `Dead letter: ${service}/${eventType}\n${error.message}`,
  });
}
```

## Key Takeaways

✅ Exponential backoff prevents thundering herd  
✅ Add jitter to prevent synchronized retries  
✅ Circuit breaker stops retrying dead services  
✅ Dead letter queue for manual inspection  
✅ Persist retry state in database  
✅ Monitor and alert on exhausted retries  

