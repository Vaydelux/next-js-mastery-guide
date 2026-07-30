---
sidebar_position: 2
title: React Hook Form & Server Actions
description: Handle form submission with Server Actions and progressive enhancement
---

# React Hook Form & Server Actions

Build forms that work with and without JavaScript using Server Actions and proper error handling.

## useActionState - Form State Management

React 19's `useActionState` connects forms to Server Actions:

```typescript
// app/actions.ts
'use server';
import { signupSchema } from '@/lib/schemas';

export async function signupAction(
  _prevState: any,
  formData: FormData
) {
  const rawData = Object.fromEntries(formData);
  
  // Validate
  const result = signupSchema.safeParse(rawData);
  if (!result.success) {
    return {
      success: false,
      errors: result.error.flatten().fieldErrors,
    };
  }

  // Create user
  try {
    const user = await createUser(result.data);
    return {
      success: true,
      message: 'Signup successful',
      user,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
    };
  }
}
```

## Client Component with Progressive Enhancement

```typescript
// app/signup/page.tsx
'use client';
import { useActionState } from 'react';
import { signupAction } from '@/app/actions';

export default function SignupForm() {
  const [state, formAction, isPending] = useActionState(signupAction, {
    success: false,
    errors: {},
  });

  return (
    <form action={formAction}>
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          aria-invalid={!!state.errors?.email}
        />
        {state.errors?.email && (
          <span className="error">{state.errors.email[0]}</span>
        )}
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          aria-invalid={!!state.errors?.password}
        />
        {state.errors?.password && (
          <span className="error">{state.errors.password[0]}</span>
        )}
      </div>

      <div>
        <label htmlFor="name">Name</label>
        <input
          id="name"
          name="name"
          type="text"
          required
          aria-invalid={!!state.errors?.name}
        />
        {state.errors?.name && (
          <span className="error">{state.errors.name[0]}</span>
        )}
      </div>

      {state.success && (
        <p className="success">{state.message}</p>
      )}
      
      {state.message && !state.success && (
        <p className="error">{state.message}</p>
      )}

      <button type="submit" disabled={isPending}>
        {isPending ? 'Signing up...' : 'Sign Up'}
      </button>
    </form>
  );
}
```

**Key Benefits:**
- Works without JavaScript (form posts to Server Action)
- Shows loading state with `isPending`
- Server-side validation errors surface to form
- Progressive enhancement built-in

## Combining with React Hook Form

For complex forms with client-side UX:

```typescript
'use client';
import { useForm } from 'react-hook-form';
import { useActionState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { signupSchema } from '@/lib/schemas';
import { signupAction } from '@/app/actions';

export default function ComplexSignupForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
  });

  const [state, formAction, isPending] = useActionState(signupAction, {
    success: false,
  });

  const onSubmit = async (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, value as string);
    });
    
    await formAction(formData);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('email')} />
      {errors.email && <p>{errors.email.message}</p>}
      
      {/* Client validation UX + Server Action handling */}
      <button type="submit" disabled={isPending}>
        {isPending ? 'Loading...' : 'Submit'}
      </button>
    </form>
  );
}
```

## Error Handling and Display

### Field-Level Errors
```typescript
// In your form, display field-specific errors
{state.errors?.email && (
  <span className="field-error">
    {state.errors.email[0]} {/* First error message */}
  </span>
)}
```

### Form-Level Errors
```typescript
// General form errors
{state.message && !state.success && (
  <div className="form-error" role="alert">
    {state.message}
  </div>
)}
```

### Structured Error Response
```typescript
export async function createPostAction(
  _prevState: any,
  formData: FormData
) {
  const result = postSchema.safeParse(Object.fromEntries(formData));
  
  if (!result.success) {
    return {
      success: false,
      errors: result.error.flatten().fieldErrors,
      fieldValues: Object.fromEntries(formData), // Preserve input
    };
  }

  // ... create post ...
}
```

## Key Takeaways

✅ Use Server Actions for form submission  
✅ useActionState automatically handles loading/errors  
✅ Forms work with or without JavaScript  
✅ Combine with React Hook Form for rich client UX  
✅ Always validate server-side, never trust client  
✅ Display errors at field and form level  

