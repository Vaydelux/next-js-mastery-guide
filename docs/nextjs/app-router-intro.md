---
sidebar_position: 2
title: App Router Introduction
---

# App Router Introduction

The **App Router** is Next.js's file-based routing system using the `app/` directory.

## File Structure = Routes

```
app/
├── page.tsx              → / (homepage)
├── about/
│   └── page.tsx         → /about
├── blog/
│   ├── page.tsx         → /blog
│   ├── layout.tsx       → Layout for all blog routes
│   └── [id]/
│       └── page.tsx     → /blog/123, /blog/456, etc.
└── api/
    └── posts/
        └── route.ts     → POST /api/posts
```

## Page Component

```typescript
// app/page.tsx
export default function Home() {
  return <h1>Welcome!</h1>;
}
```

## Layouts

Shared UI for multiple pages:

```typescript
// app/layout.tsx (root layout)
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html>
      <body>{children}</body>
    </html>
  );
}

// app/blog/layout.tsx (blog section layout)
export default function BlogLayout({ children }) {
  return (
    <div>
      <nav>Blog Navigation</nav>
      {children}
    </div>
  );
}
```

## Dynamic Routes

Handle multiple pages with one file:

```typescript
// app/blog/[id]/page.tsx
export default function BlogPost({ params }) {
  return <h1>Post {params.id}</h1>;
}

// /blog/123 → params.id = "123"
// /blog/hello → params.id = "hello"
```

## API Routes

Backend endpoints:

```typescript
// app/api/posts/route.ts
export async function GET() {
  return Response.json({ posts: [] });
}

export async function POST(request) {
  const data = await request.json();
  return Response.json({ success: true });
}
```

## Next Steps

Learn [File-Based Routing](./file-based-routing)
