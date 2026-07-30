---
sidebar_position: 5
title: Read Operation (GET)
---

import Quiz from '../../src/components/Quiz';

# 📖 Read Operation - Fetching Posts

The Read operation retrieves data from the database. It's the most common operation in most applications.

## SQL Query

### Get All Posts

```sql
SELECT 
    posts.*,
    users.name AS author_name,
    users.email AS author_email
FROM posts
JOIN users ON posts.user_id = users.id
WHERE posts.status = 'published'
ORDER BY posts.created_at DESC
LIMIT 10;
```

### Get Single Post

```sql
SELECT 
    posts.*,
    users.name AS author_name,
    users.email AS author_email
FROM posts
JOIN users ON posts.user_id = users.id
WHERE posts.id = $1 AND posts.status = 'published';
```

## Step 1: Create Database Query Functions

Create `lib/posts.ts`:

```typescript
import { executeQuery } from './dbConnect';
import { Post } from '@/types';

// Get all published posts
export async function getPosts(limit = 10, offset = 0) {
  try {
    const result = await executeQuery(
      `SELECT 
        posts.id,
        posts.title,
        posts.excerpt,
        posts.slug,
        posts.created_at,
        posts.views,
        users.name AS author_name,
        users.email AS author_email
      FROM posts
      JOIN users ON posts.user_id = users.id
      WHERE posts.status = $1
      ORDER BY posts.created_at DESC
      LIMIT $2 OFFSET $3`,
      ['published', limit, offset]
    );

    return result.rows;
  } catch (error) {
    console.error('Error fetching posts:', error);
    throw error;
  }
}

// Get single post by ID
export async function getPostById(id: number) {
  try {
    const result = await executeQuery(
      `SELECT 
        posts.*,
        users.name AS author_name,
        users.email AS author_email
      FROM posts
      JOIN users ON posts.user_id = users.id
      WHERE posts.id = $1 AND posts.status = $2`,
      [id, 'published']
    );

    if (result.rows.length === 0) {
      throw new Error('Post not found');
    }

    return result.rows[0];
  } catch (error) {
    console.error('Error fetching post:', error);
    throw error;
  }
}

// Get post by slug (URL-friendly name)
export async function getPostBySlug(slug: string) {
  try {
    const result = await executeQuery(
      `SELECT 
        posts.*,
        users.name AS author_name,
        users.email AS author_email
      FROM posts
      JOIN users ON posts.user_id = users.id
      WHERE posts.slug = $1 AND posts.status = $2`,
      [slug, 'published']
    );

    if (result.rows.length === 0) {
      throw new Error('Post not found');
    }

    return result.rows[0];
  } catch (error) {
    console.error('Error fetching post:', error);
    throw error;
  }
}

// Get post count
export async function getPostCount() {
  try {
    const result = await executeQuery(
      `SELECT COUNT(*) as count FROM posts WHERE status = $1`,
      ['published']
    );

    return parseInt(result.rows[0].count);
  } catch (error) {
    console.error('Error counting posts:', error);
    throw error;
  }
}
```

## Step 2: Create API Route

Create `app/api/posts/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getPosts, getPostCount } from '@/lib/posts';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: NextRequest) {
  try {
    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Validate pagination
    if (page < 1 || limit < 1 || limit > 100) {
      return errorResponse('Invalid pagination parameters', {
        status: 400,
      });
    }

    // Calculate offset
    const offset = (page - 1) * limit;

    // Fetch posts and count
    const [posts, total] = await Promise.all([
      getPosts(limit, offset),
      getPostCount(),
    ]);

    return successResponse(
      {
        posts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
      { message: 'Posts fetched successfully' }
    );
  } catch (error) {
    console.error('API error:', error);
    return errorResponse('Failed to fetch posts', { status: 500 });
  }
}
```

## Step 3: Get Single Post Route

Create `app/api/posts/[id]/route.ts`:

```typescript
import { NextRequest } from 'next/server';
import { getPostById } from '@/lib/posts';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const postId = parseInt(params.id);

    if (isNaN(postId)) {
      return errorResponse('Invalid post ID', { status: 400 });
    }

    const post = await getPostById(postId);

    return successResponse(post, { message: 'Post fetched successfully' });
  } catch (error: any) {
    if (error.message === 'Post not found') {
      return errorResponse('Post not found', { status: 404 });
    }

    console.error('API error:', error);
    return errorResponse('Failed to fetch post', { status: 500 });
  }
}
```

## Step 4: Create React Hook

Create `hooks/usePosts.ts`:

```typescript
'use client';

import { useState, useEffect } from 'react';

interface Post {
  id: number;
  title: string;
  excerpt: string;
  slug: string;
  author_name: string;
  created_at: string;
}

interface PaginationData {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export function usePosts(page = 1, limit = 10) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState<PaginationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `/api/posts?page=${page}&limit=${limit}`
        );

        if (!response.ok) {
          throw new Error('Failed to fetch posts');
        }

        const data = await response.json();
        setPosts(data.data.posts);
        setPagination(data.data.pagination);
      } catch (err: any) {
        setError(err.message);
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [page, limit]);

  return { posts, pagination, loading, error };
}

// Hook for single post
export function usePost(id: number) {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/posts/${id}`);

        if (!response.ok) {
          throw new Error('Failed to fetch post');
        }

        const data = await response.json();
        setPost(data.data);
      } catch (err: any) {
        setError(err.message);
        setPost(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPost();
    }
  }, [id]);

  return { post, loading, error };
}
```

## Step 5: Create Components

### PostCard Component

Create `components/PostCard.tsx`:

```typescript
'use client';

import Link from 'next/link';

interface PostCardProps {
  id: number;
  title: string;
  excerpt: string;
  slug: string;
  authorName: string;
  createdAt: string;
}

export function PostCard({
  id,
  title,
  excerpt,
  slug,
  authorName,
  createdAt,
}: PostCardProps) {
  const date = new Date(createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <article className="border rounded-lg p-6 hover:shadow-lg transition-shadow">
      <Link href={`/posts/${slug}`}>
        <h2 className="text-2xl font-bold mb-2 hover:text-blue-600">
          {title}
        </h2>
      </Link>

      <p className="text-gray-600 mb-4">{excerpt}</p>

      <div className="flex justify-between items-center text-sm text-gray-500">
        <span>By {authorName}</span>
        <time>{date}</time>
      </div>

      <Link
        href={`/posts/${slug}`}
        className="inline-block mt-4 text-blue-600 hover:text-blue-800 font-semibold"
      >
        Read More →
      </Link>
    </article>
  );
}
```

### Posts List Component

Create `components/PostsList.tsx`:

```typescript
'use client';

import { usePosts } from '@/hooks/usePosts';
import { PostCard } from './PostCard';
import { useState } from 'react';

export function PostsList() {
  const [page, setPage] = useState(1);
  const { posts, pagination, loading, error } = usePosts(page, 10);

  if (loading) {
    return <div className="text-center py-8">Loading posts...</div>;
  }

  if (error) {
    return <div className="text-red-600 py-8">Error: {error}</div>;
  }

  if (posts.length === 0) {
    return <div className="text-center py-8">No posts found.</div>;
  }

  return (
    <div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            id={post.id}
            title={post.title}
            excerpt={post.excerpt}
            slug={post.slug}
            authorName={post.author_name}
            createdAt={post.created_at}
          />
        ))}
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(
            (pageNum) => (
              <button
                key={pageNum}
                onClick={() => setPage(pageNum)}
                className={`px-4 py-2 rounded ${
                  page === pageNum
                    ? 'bg-blue-600 text-white'
                    : 'border hover:bg-gray-100'
                }`}
              >
                {pageNum}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
```

## Step 6: Create Posts Page

Create `app/posts/page.tsx`:

```typescript
import { PostsList } from '@/components/PostsList';

export const metadata = {
  title: 'Blog Posts',
  description: 'Read all blog posts',
};

export default function PostsPage() {
  return (
    <main className="container mx-auto py-8">
      <h1 className="text-4xl font-bold mb-8">All Posts</h1>
      <PostsList />
    </main>
  );
}
```

## Quiz: Read Operations

<Quiz
  question="What does JOIN do in SQL?"
  options={[
    "Combines data from multiple tables",
    "Filters rows",
    "Sorts data",
    "Counts rows"
  ]}
  correctAnswer={0}
  explanation="JOIN combines data from multiple tables based on a relationship. In our case, we JOIN posts with users to get author information."
/>

<Quiz
  question="What is pagination?"
  options={[
    "Splitting data into pages for better performance",
    "Deleting old data",
    "Sorting data alphabetically",
    "Creating backups"
  ]}
  correctAnswer={0}
  explanation="Pagination divides large result sets into smaller chunks (pages). It improves performance and user experience by not loading everything at once."
/>

## Key Takeaways

✅ Use JOINs to combine related data  
✅ Implement pagination for large datasets  
✅ Use React hooks to manage fetch logic  
✅ Create reusable components  
✅ Handle loading and error states  

## Next Step

Now let's implement [Create Operation](./create-operation) to let users publish posts!
