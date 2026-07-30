---
sidebar_position: 1
title: Schema-First Validation with Zod
description: Define validation once, use everywhere with Zod and TypeScript
---

# Schema-First Validation with Zod

Define your validation schema once and automatically get TypeScript types, ensuring consistency across client and server.

## Why Schema-First?

Instead of writing validation logic separately on client and server:

```typescript
// BAD - Validation split across client/server
// client.ts
if (!email.includes('@')) { /* error */ }
if (password.length < 8) { /* error */ }

// server.ts
if (!email || !email.includes('@')) { /* error */ }
if (!password || password.length < 8) { /* error */ }
```

Use one source of truth:

```typescript
// lib/schemas.ts
import { z } from 'zod';

export const signupSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'At least 8 characters'),
  name: z.string().min(1, 'Name required'),
});

// Infer TypeScript type
export type SignupInput = z.infer<typeof signupSchema>;
```

## Defining Schemas

### Basic Types
```typescript
import { z } from 'zod';

const userSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  name: z.string(),
  age: z.number().int().min(0).max(150),
  verified: z.boolean(),
  createdAt: z.date(),
});

// Extract TypeScript type
type User = z.infer<typeof userSchema>;
```

### Arrays and Objects
```typescript
const articleSchema = z.object({
  title: z.string().min(5).max(200),
  content: z.string().min(100),
  tags: z.array(z.string()).min(1),
  metadata: z.object({
    wordCount: z.number(),
    readTime: z.number(),
  }),
  comments: z.array(z.object({
    text: z.string(),
    author: z.string(),
    createdAt: z.date(),
  })).optional(),
});
```

### Unions and Discriminated Unions
```typescript
// Simple union
const statusSchema = z.union([
  z.literal('pending'),
  z.literal('active'),
  z.literal('archived'),
]);

// Discriminated union (better TypeScript)
const paymentSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('card'),
    cardNumber: z.string(),
    cvv: z.string(),
  }),
  z.object({
    type: z.literal('paypal'),
    email: z.string().email(),
  }),
  z.object({
    type: z.literal('bank'),
    accountNumber: z.string(),
    routingNumber: z.string(),
  }),
]);
```

### Conditional Validation
```typescript
const eventSchema = z.object({
  title: z.string(),
  recurring: z.boolean(),
  startDate: z.date(),
  // Only required if recurring = true
  recurrencePattern: z.string().optional(),
}).refine((data) => {
  if (data.recurring && !data.recurrencePattern) {
    return false;
  }
  return true;
}, {
  message: 'Recurrence pattern required for recurring events',
  path: ['recurrencePattern'],
});
```

## Validation at Boundaries

### Client-Side (UX)
```typescript
// app/signup/page.tsx
'use client';
import { signupSchema } from '@/lib/schemas';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

export default function SignupPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema), // Client-side validation
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('email')} />
      {errors.email && <p>{errors.email.message}</p>}
      
      <input {...register('password')} type="password" />
      {errors.password && <p>{errors.password.message}</p>}
    </form>
  );
}
```

### Server-Side (Security)
```typescript
// app/api/signup/route.ts
import { signupSchema } from '@/lib/schemas';

export async function POST(request: Request) {
  const body = await request.json();
  
  // Validate - client validation is UX, this is security
  const result = signupSchema.safeParse(body);
  
  if (!result.success) {
    return Response.json(
      { error: result.error.format() },
      { status: 400 }
    );
  }

  const { email, password, name } = result.data;
  
  // Process signup...
  const user = await createUser({ email, password, name });
  
  return Response.json(user);
}
```

## Reusing Schemas

### Extend Base Schema
```typescript
const baseUserSchema = z.object({
  email: z.string().email(),
  name: z.string(),
});

const createUserSchema = baseUserSchema.extend({
  password: z.string().min(8),
});

const updateUserSchema = baseUserSchema.partial(); // All fields optional
```

### Compose Schemas
```typescript
const addressSchema = z.object({
  street: z.string(),
  city: z.string(),
  state: z.string(),
  zipCode: z.string(),
});

const userWithAddressSchema = z.object({
  email: z.string().email(),
  name: z.string(),
  address: addressSchema, // Compose
});
```

## Parsing and Validation

### Safe Parse (Returns Result)
```typescript
const result = userSchema.safeParse(data);

if (!result.success) {
  console.error(result.error.issues); // Validation errors
  return;
}

const user = result.data; // Type-safe
```

### Parse (Throws Error)
```typescript
try {
  const user = userSchema.parse(data); // Throws on error
  console.log(user);
} catch (error) {
  console.error(error.errors);
}
```

### Transformation
```typescript
const emailSchema = z.string().email().toLowerCase();

const result = emailSchema.parse('JOHN@EXAMPLE.COM');
console.log(result); // 'john@example.com'
```

## Key Takeaways

✅ Define schema once, use for TS types and validation  
✅ Validate on both client (UX) and server (security)  
✅ Never trust client-side validation as security boundary  
✅ Use discriminated unions for better TypeScript  
✅ Reuse and compose schemas to stay DRY  

