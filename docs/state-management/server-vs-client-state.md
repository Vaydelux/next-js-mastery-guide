---
sidebar_position: 2
title: Server vs Client State Boundary
description: Understand where state lives and how Server Components change the paradigm
---

# Server vs Client State Boundary

The fundamental shift in Next.js App Router: Server Components are the default. Understand what state goes where.

## The New Mental Model

```
┌─────────────────────────────────────────────────────────┐
│  Next.js 13+ App Router (Server by default)             │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Server Component                 Client Component     │
│  ├─ Access database directly      ├─ UI interactions  │
│  ├─ Secrets (API keys)            ├─ Browser APIs    │
│  ├─ Direct DB queries              ├─ Real-time state│
│  └─ Pass data down                 └─ Event handlers │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## Server State (Server Components)

Data accessed on the server, rendered to HTML:

```typescript
// app/posts/page.tsx - Server Component (default)
export default async function PostsPage() {
  // Direct database access - SAFE, server-side only
  const posts = await db.query(
    'SELECT * FROM posts ORDER BY created_at DESC'
  );

  // This data is rendered to HTML, never exposed to browser
  return (
    <div>
      {posts.map(post => (
        <article key={post.id}>
          <h2>{post.title}</h2>
          <p>{post.content}</p>
        </article>
      ))}
    </div>
  );
}
```

**Characteristics:**
- Can access database, file system, secrets
- Rendered once on server → sent as HTML
- No client-side JavaScript for data fetching
- Perfect for SEO (content in HTML)
- Zero bundle size impact

## Client State (Client Components)

Behavior and interactivity managed in the browser:

```typescript
// app/posts/client-filters.tsx - Client Component
'use client';
import { useState } from 'react';
import { useThemeStore } from '@/lib/store';

export default function PostFilters() {
  const [search, setSearch] = useState('');
  const { theme } = useThemeStore();

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Filter posts..."
      />
      {/* search is ephemeral, only lives in browser */}
    </div>
  );
}
```

**Characteristics:**
- State lives in browser memory only
- Can use hooks (useState, useContext)
- Can interact with browser APIs
- Adds to JavaScript bundle
- Lost on page refresh (unless persisted)

## The Boundary Problem: Fetching in Client Components

**❌ Anti-pattern: Fetching in useEffect**

```typescript
'use client';
import { useEffect, useState } from 'react';

export default function PostsList() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    // ❌ This runs AFTER page loads, waterfalls requests
    fetch('/api/posts')
      .then(r => r.json())
      .then(setPosts);
  }, []);

  return <div>{posts.map(p => <div key={p.id}>{p.title}</div>)}</div>;
}
```

**Problems:**
- Empty on first load (bad UX, bad SEO)
- Waterfall: page loads → JavaScript loads → fetch starts
- Network tab shows API calls (security exposure)
- Harder to handle errors

**✅ Solution: Fetch in Server Component, Pass Down**

```typescript
// app/posts/page.tsx - Server Component
export default async function PostsPage() {
  // Fetch on server
  const posts = await db.query('SELECT * FROM posts LIMIT 10');

  return <PostsList posts={posts} />;
}

// app/posts/post-list.tsx - Client Component
'use client';
import type { Post } from '@/lib/types';

interface Props {
  posts: Post[];
}

export default function PostsList({ posts }: Props) {
  const [filteredPosts, setFilteredPosts] = useState(posts);

  return (
    <div>
      {filteredPosts.map(p => <PostItem key={p.id} post={p} />)}
    </div>
  );
}
```

**Benefits:**
- Data in HTML (fast, SEO friendly)
- Client filters already-loaded data (instant)
- No network waterfall
- Smaller initial bundle

## Mixing Server & Client: The Proper Pattern

Most pages need both:

```typescript
// app/blog/page.tsx - Server Component
import PostFilters from '@/components/post-filters'; // Client component

export default async function BlogPage() {
  // Server: fetch from database
  const posts = await getPosts();
  const categories = await getCategories();

  return (
    <>
      {/* Pass data to client component */}
      <PostFilters
        posts={posts}
        categories={categories}
      />
    </>
  );
}
```

```typescript
// components/post-filters.tsx - Client Component
'use client';
import { useState } from 'react';
import type { Post, Category } from '@/lib/types';

interface Props {
  posts: Post[];
  categories: Category[];
}

export default function PostFilters({ posts, categories }: Props) {
  const [selected, setSelected] = useState<string>('');

  // Filter client-side (already have data from server)
  const filtered = selected
    ? posts.filter(p => p.categoryId === selected)
    : posts;

  return (
    <>
      <select value={selected} onChange={(e) => setSelected(e.target.value)}>
        <option value="">All</option>
        {categories.map(c => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>

      <div>
        {filtered.map(p => (
          <div key={p.id}>{p.title}</div>
        ))}
      </div>
    </>
  );
}
```

## When Client State Needs Server Sync

Save state to database via Server Actions:

```typescript
'use client';
import { useActionState } from 'react';
import { savePreferencesAction } from '@/app/actions';

interface Preferences {
  postsPerPage: number;
  sortBy: 'newest' | 'oldest';
}

export default function UserPreferences({
  initialPrefs,
}: {
  initialPrefs: Preferences;
}) {
  const [prefs, setPrefs] = useActionState(
    async (prev, formData) => {
      const newPrefs = {
        postsPerPage: parseInt(formData.get('postsPerPage') as string),
        sortBy: formData.get('sortBy') as 'newest' | 'oldest',
      };
      
      // Save to server/database
      await savePreferencesAction(newPrefs);
      
      return newPrefs;
    },
    initialPrefs
  );

  return (
    <form>
      <select
        name="postsPerPage"
        defaultValue={prefs.postsPerPage}
      >
        <option value="10">10 per page</option>
        <option value="25">25 per page</option>
        <option value="50">50 per page</option>
      </select>

      <button type="submit">Save</button>
    </form>
  );
}
```

## Server Actions - The Bridge

Server Actions let client components call server code:

```typescript
// app/actions.ts
'use server';
import { db } from '@/lib/db';

export async function likePost(postId: string, userId: string) {
  // Server code: safe to use secrets, database
  await db.query(
    'INSERT INTO likes (post_id, user_id) VALUES ($1, $2)',
    [postId, userId]
  );
  
  // Revalidate cache
  revalidatePath('/posts');
}
```

```typescript
// app/posts/post-item.tsx - Client Component
'use client';
import { likePost } from '@/app/actions';

export default function PostItem({ post, userId }: Props) {
  const [liked, setLiked] = useState(false);

  const handleLike = async () => {
    setLiked(true);
    await likePost(post.id, userId);
  };

  return (
    <article>
      <h2>{post.title}</h2>
      <button onClick={handleLike} disabled={liked}>
        {liked ? 'Liked' : 'Like'}
      </button>
    </article>
  );
}
```

## Key Takeaways

✅ Server Components: fetch data, send HTML  
✅ Client Components: interactivity and browser APIs  
✅ Fetch on server, pass data to client  
✅ Use Server Actions to bridge client ↔ server  
✅ Never mix data fetching in useEffect with Server Components  
✅ Client state stores (Zustand) for UI state only  

