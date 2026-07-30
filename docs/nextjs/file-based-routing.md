---
sidebar_position: 3
title: File-Based Routing
---

# File-Based Routing

## How It Works

Every file creates a route automatically.

## Basic Routes

```
app/
├── page.tsx          → GET /
├── about/page.tsx    → GET /about
├── contact/page.tsx  → GET /contact
```

## Nested Routes

```
app/
└── blog/
    ├── page.tsx              → GET /blog
    ├── featured/page.tsx     → GET /blog/featured
    └── latest/page.tsx       → GET /blog/latest
```

## Dynamic Routes

Create flexible routes:

```
app/blog/[slug]/page.tsx
```

This matches:
- `/blog/hello`
- `/blog/my-first-post`
- `/blog/anything`

```typescript
export default function Post({ params }) {
  return <h1>Post: {params.slug}</h1>;
}
```

## Catch-All Routes

```
app/docs/[...slug]/page.tsx
```

Matches:
- `/docs/react` → params.slug = ["react"]
- `/docs/react/hooks` → params.slug = ["react", "hooks"]
- `/docs/react/hooks/useState` → params.slug = ["react", "hooks", "useState"]

## API Routes

```
app/api/posts/route.ts        → GET /api/posts
app/api/posts/[id]/route.ts   → GET /api/posts/123
```

## Next Steps

Learn about [Pages & Layouts](./pages-and-layouts)
