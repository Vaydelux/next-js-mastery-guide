---
sidebar_position: 1
title: Security Best Practices
---

# Security Best Practices

Build secure applications that protect user data.

## Authentication

### Password Security

```typescript
// Hash passwords with bcrypt
import bcrypt from 'bcrypt';

export async function hashPassword(password: string) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

// Never store plaintext passwords
// Bad: user.password = req.body.password
// Good: user.password_hash = await hashPassword(req.body.password)
```

### Session Management

```typescript
// Create secure sessions
export async function createSession(userId: string) {
  const sessionId = crypto.randomUUID();
  
  await db.query(
    'INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, $3)',
    [sessionId, userId, new Date(Date.now() + 24 * 60 * 60 * 1000)]
  );
  
  return sessionId;
}

// Validate session
export async function validateSession(sessionId: string) {
  const result = await db.query(
    'SELECT user_id FROM sessions WHERE id = $1 AND expires_at > NOW()',
    [sessionId]
  );
  
  return result.rows[0]?.user_id;
}
```

## Input Validation

### Sanitization

```typescript
// Prevent SQL injection with parameterized queries
// Bad
const query = `SELECT * FROM users WHERE email = '${email}'`;

// Good
const result = await db.query(
  'SELECT * FROM users WHERE email = $1',
  [email]
);

// Validate input with Zod
import { z } from 'zod';

const UserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2).max(100)
});

export async function createUser(data: unknown) {
  const validated = UserSchema.parse(data);
  // Process validated data
}
```

### XSS Prevention

```typescript
// Escape HTML in output
// Bad - renders HTML
<div>{userContent}</div>

// Good - escapes HTML
import { escapeHtml } from 'escape-html';
<div>{escapeHtml(userContent)}</div>

// Or use React (auto-escapes)
<div>{userContent}</div>  // React automatically escapes
```

## HTTPS & TLS

```typescript
// Enforce HTTPS in production
export async function middleware(request: Request) {
  if (process.env.NODE_ENV === 'production' && 
      request.headers.get('x-forwarded-proto') !== 'https') {
    return Response.redirect(
      `https://${request.headers.get('host')}${request.url.split('//')[1]}`,
      301
    );
  }
  
  return NextResponse.next();
}
```

## CORS

```typescript
// Configure CORS properly
export async function GET(request: Request) {
  const origin = request.headers.get('origin');
  const allowedOrigins = ['https://example.com', 'https://app.example.com'];
  
  if (!allowedOrigins.includes(origin)) {
    return new Response('Not allowed', { status: 403 });
  }
  
  return Response.json(data, {
    headers: {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST',
      'Access-Control-Allow-Credentials': 'true'
    }
  });
}
```

## Rate Limiting

```typescript
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1 h'),
});

export async function POST(request: Request) {
  const identifier = request.headers.get('x-forwarded-for');
  const { success } = await ratelimit.limit(identifier);
  
  if (!success) {
    return new Response('Too many requests', { status: 429 });
  }
  
  // Process request
}
```

## CSRF Protection

```typescript
// Use built-in Next.js CSRF protection
// Or implement manually with tokens
import crypto from 'crypto';

function generateCSRFToken() {
  return crypto.randomBytes(32).toString('hex');
}

function verifyCSRFToken(token: string, storedToken: string) {
  return crypto.timingSafeEqual(
    Buffer.from(token),
    Buffer.from(storedToken)
  );
}
```

## Security Headers

```typescript
// next.config.js
export default {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains'
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'"
          }
        ]
      }
    ];
  }
};
```

## Data Protection

```typescript
// Encrypt sensitive data
import crypto from 'crypto';

function encryptData(data: string, key: string) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(key), iv);
  
  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  return iv.toString('hex') + ':' + encrypted;
}

function decryptData(encrypted: string, key: string) {
  const parts = encrypted.split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key), iv);
  
  let decrypted = decipher.update(parts[1], 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}
```

## Security Checklist

- [ ] Use HTTPS everywhere
- [ ] Hash passwords with bcrypt
- [ ] Validate all inputs
- [ ] Use parameterized queries
- [ ] Implement rate limiting
- [ ] Add CSRF tokens
- [ ] Set security headers
- [ ] Encrypt sensitive data
- [ ] Use environment variables for secrets
- [ ] Keep dependencies updated
- [ ] Monitor for vulnerabilities
- [ ] Log security events

## Next Steps

Learn [API Design](../api-design/rest) for building secure APIs.
