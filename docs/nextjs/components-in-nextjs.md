---
sidebar_position: 5
title: Components in Next.js
---

# Components in Next.js

## Server Components

Run on the **server** by default. Can access databases directly.

```typescript
// app/posts/page.tsx
export default async function PostsList() {
  const posts = await fetch('your-api.com/posts');
  const data = await posts.json();
  
  return (
    <ul>
      {data.map(post => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  );
}
```

**Benefits:**
- Access databases directly
- Keep API keys safe
- No JavaScript sent to browser

## Client Components

Run in the **browser**. Can use hooks and interactivity.

```typescript
// app/counter/client.tsx
'use client'; // Mark as client component

import { useState } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);
  
  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
```

**When to use:**
- onClick, onChange handlers
- useState, useEffect hooks
- Browser-only APIs (localStorage, etc.)

## Mixing Server and Client

```typescript
// app/page.tsx (server)
import Counter from './counter';

export default function Home() {
  // This is a server component
  return (
    <div>
      <h1>Welcome</h1>
      <Counter /> {/* Client component inside */}
    </div>
  );
}
```

## Component Types

| Type | Runs On | Use Case |
|------|---------|----------|
| Server | Server | Fetch data, databases |
| Client | Browser | Interactive UI |
| Both | Both | Can use either |

## Next Steps

Learn [Styling in Next.js](./styling-approaches)
