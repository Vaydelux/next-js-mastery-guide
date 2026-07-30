---
sidebar_position: 1
title: Error Handling & Error Boundaries
---

# Error Handling & Error Boundaries

Build resilient applications that handle failures gracefully.

## Error Boundaries

```typescript
// app/components/ErrorBoundary.tsx
'use client';
import { ReactNode } from 'react';

export class ErrorBoundary extends React.Component<
  { children: ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div>
          <h2>Something went wrong</h2>
          <p>{this.state.error?.message}</p>
          <button onClick={() => this.setState({ hasError: false })}>
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

## Try-Catch

```typescript
export async function POST(request: Request) {
  try {
    const data = await request.json();
    const user = await createUser(data);
    return Response.json(user, { status: 201 });
  } catch (error) {
    console.error('Create user error:', error);
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

## Key Takeaways

✅ Use Error Boundaries for UI errors  
✅ Use try-catch for API errors  
✅ Always provide fallback UI  
✅ Log errors for debugging  

