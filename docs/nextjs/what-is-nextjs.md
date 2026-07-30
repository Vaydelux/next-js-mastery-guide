---
sidebar_position: 1
title: What is Next.js?
---

# What is Next.js?

Next.js is a **React framework** that makes building full-stack web applications easier. It provides tools for:
- Building frontend UI with React
- Creating backend APIs
- Optimizing performance
- Deploying easily

## Before Next.js

Building a full-stack app meant:
- React frontend (separate)
- Node.js backend (separate)
- Managing two projects
- Deploying to two places
- Context switching between languages

## With Next.js

- Single React project for everything
- Frontend AND backend in one place
- Deploy together as one app
- Unified experience

## Key Features

### 1. App Router (Latest)
File-based routing system. Files create routes automatically:

```
app/
  page.tsx          → yoursite.com/
  blog/
    page.tsx        → yoursite.com/blog
    [id]/
      page.tsx      → yoursite.com/blog/123
```

### 2. Server & Client Components
- **Server Components** - Run on server, handle database
- **Client Components** - Run in browser, interactive

### 3. API Routes
Create backend endpoints in your project:

```typescript
// app/api/posts/route.ts
export async function GET() {
  return Response.json({ posts: [...] });
}
```

### 4. Database Integration
Easily connect to PostgreSQL or any database

### 5. Built-in Optimizations
- Automatic code splitting
- Image optimization
- CSS optimization
- Font optimization

## Why Use Next.js?

✅ **Full-stack in one framework**
✅ **Great developer experience**
✅ **Production ready**
✅ **Amazing performance**
✅ **Huge ecosystem**
✅ **Company backed** (Vercel)

## Next.js vs React

| Feature | React | Next.js |
|---------|-------|---------|
| Routing | Manual (React Router) | Built-in file-based |
| Backend | Separate | Integrated |
| Database | Separate | Easy integration |
| Deployment | Anywhere | Optimized for Vercel |
| Learning | Lower | Builds on React |

## Getting Started

```bash
# Create new Next.js app
npx create-next-app@latest my-blog

# Start development server
cd my-blog
pnpm dev

# Visit http://localhost:3000
```

## Real-World Use Cases

- **Blogs** - Blogs with admin panels
- **E-commerce** - Online stores
- **SaaS** - Subscription apps
- **Dashboards** - Data dashboards
- **Social apps** - Community platforms
- **Content sites** - Publishing platforms

## Next Steps

- Learn [App Router Intro](./app-router-intro)
- Master [File-Based Routing](./file-based-routing)
- Build [Your First App](../blog-crud/introduction)
