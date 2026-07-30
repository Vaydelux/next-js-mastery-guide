---
sidebar_position: 1
title: Metadata API Fundamentals
description: Master static and dynamic metadata in Next.js App Router
---

# Metadata API Fundamentals

Implement SEO-safe metadata with Next.js Metadata API, resolved server-side before page render.

## Static vs Dynamic Metadata

### Static Metadata - Most Common

For pages with fixed titles and descriptions:

```typescript
// app/about/page.tsx
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn more about our company, mission, and team.',
  keywords: ['company', 'about', 'team'],
  authors: [{ name: 'Your Company' }],
};

export default function AboutPage() {
  return <div>About content</div>;
}
```

**When to use:** Static pages, marketing content, documentation.

### Dynamic Metadata - Data-Driven Titles

For pages where title/description come from database:

```typescript
// app/blog/[slug]/page.tsx
import { Metadata, MetadataRoute } from 'next';

interface Props {
  params: Promise<{ slug: string }>;
}

// Async function to fetch data and return metadata
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  
  // Fetch from database
  const post = await db.query(
    'SELECT title, excerpt, published_at FROM posts WHERE slug = $1',
    [slug]
  );

  if (!post.rows[0]) {
    return {
      title: 'Post Not Found',
    };
  }

  const { title, excerpt } = post.rows[0];

  return {
    title,
    description: excerpt,
    openGraph: {
      title,
      description: excerpt,
      type: 'article',
      publishedTime: new Date(post.rows[0].published_at).toISOString(),
    },
  };
}

export default function BlogPost({ params }) {
  // Component receives same params
  return <div>Blog content</div>;
}
```

**Key Point:** `generateMetadata` is called before component renders. Use it for async data fetching.

### Title Template Pattern

Consistent site-wide title suffix:

```typescript
// app/layout.tsx
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    template: '%s | My Blog', // %s gets replaced with page title
    default: 'My Blog',        // Used when no title provided
  },
  description: 'Read my latest thoughts',
};

export default function RootLayout({ children }) {
  return (
    <html>
      <body>{children}</body>
    </html>
  );
}
```

Now pages only set their title:

```typescript
// app/blog/page.tsx
export const metadata: Metadata = {
  title: 'Latest Posts', // Becomes "Latest Posts | My Blog"
};
```

## Metadata Inheritance and Override

Metadata flows down the layout hierarchy:

```
RootLayout (site-wide metadata)
  ├─ BlogLayout (inherit + override)
  │   └─ BlogPost (inherit + override)
```

```typescript
// app/layout.tsx - Root metadata
export const metadata: Metadata = {
  title: { template: '%s | My Site', default: 'My Site' },
  description: 'Welcome',
  robots: { index: true, follow: true },
};

// app/blog/layout.tsx - Override specific fields
export const metadata: Metadata = {
  title: { template: '%s | Blog', default: 'Blog' },
  // robots inherited from root
};

// app/blog/[slug]/page.tsx - Data-driven override
export async function generateMetadata({ params }): Promise<Metadata> {
  const post = await getPost(params.slug);
  
  return {
    title: post.title,
    description: post.excerpt,
    // Overrides: title from root template, keeps robots
  };
}
```

## Common Metadata Fields

```typescript
export const metadata: Metadata = {
  // Basic
  title: 'My Page',
  description: 'Page description for search engines',
  
  // Keywords and classification
  keywords: ['keyword1', 'keyword2'],
  category: 'technology',
  
  // Authors and creator
  authors: [{ name: 'John Doe', url: 'https://example.com' }],
  creator: 'John Doe',
  
  // Robots and crawling
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: { index: true, follow: true },
  },
  
  // Canonical URL (prevent duplicate content penalties)
  alternates: {
    canonical: 'https://example.com/page',
  },
  
  // View port and mobile
  viewport: {
    width: 'device-width',
    initialScale: 1,
  },
};
```

## Metadata Composition Pattern

Reuse metadata across pages:

```typescript
// lib/metadata.ts
import { Metadata } from 'next';

export const createPageMetadata = (
  title: string,
  description: string,
  overrides?: Partial<Metadata>
): Metadata => {
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
    },
    ...overrides,
  };
};

// app/about/page.tsx
import { createPageMetadata } from '@/lib/metadata';

export const metadata = createPageMetadata(
  'About Us',
  'Learn about our company'
);
```

## Async Dynamic Metadata with Error Handling

Handle cases where data fetch fails:

```typescript
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  try {
    const post = await db.query(
      'SELECT title, excerpt FROM posts WHERE slug = $1',
      [slug]
    );

    if (!post.rows[0]) {
      // Return fallback metadata for not-found
      return {
        title: '404 - Post Not Found',
        robots: { index: false }, // Don't index 404 pages
      };
    }

    return {
      title: post.rows[0].title,
      description: post.rows[0].excerpt,
    };
  } catch (error) {
    console.error('Metadata fetch error:', error);
    
    // Return safe fallback on error
    return {
      title: 'Error',
      robots: { index: false },
    };
  }
}
```

## Key Takeaways

✅ Static metadata for fixed content  
✅ Dynamic metadata for data-driven pages  
✅ Title template ensures consistency  
✅ Metadata resolved server-side (always SEO-safe)  
✅ Inheritance patterns reduce repetition  
✅ Handle errors gracefully with fallbacks  

