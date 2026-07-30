---
sidebar_position: 3
title: Sitemaps, Robots & Crawl Control
description: Generate sitemaps from your database and control search engine crawling
---

# Sitemaps, Robots & Crawl Control

Guide search engines effectively through your site with dynamic sitemaps and crawl rules.

## Dynamic Sitemap Generation

Generate sitemap from your actual database content, not hand-maintained:

```typescript
// app/sitemap.ts
import { MetadataRoute } from 'next';
import { db } from '@/lib/db';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://example.com';

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  // Dynamic blog posts from database
  const posts = await db.query(
    'SELECT slug, updated_at FROM posts WHERE published_at <= NOW() ORDER BY updated_at DESC'
  );

  const dynamicPages: MetadataRoute.Sitemap = posts.rows.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.updated_at,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  // Dynamic category pages
  const categories = await db.query(
    'SELECT slug FROM categories WHERE post_count > 0'
  );

  const categoryPages: MetadataRoute.Sitemap = categories.rows.map(
    (cat) => ({
      url: `${baseUrl}/category/${cat.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })
  );

  return [...staticPages, ...dynamicPages, ...categoryPages];
}
```

## Robots.txt Configuration

Control crawling with dynamic robots.txt:

```typescript
// app/robots.ts
import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*', // All crawlers
        allow: '/',
        disallow: ['/admin', '/api', '/private'],
        crawlDelay: 1, // Wait 1 second between requests
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        crawlDelay: 0.5, // Google can crawl faster
      },
      {
        userAgent: 'Bingbot',
        crawlDelay: 1,
      },
    ],
    sitemap: 'https://example.com/sitemap.xml',
    host: 'https://example.com',
  };
}
```

## Block Specific Pages from Indexing

Use `noindex` for pages you don't want in search results:

### Via Metadata API
```typescript
// app/admin/page.tsx
import { Metadata } from 'next';

export const metadata: Metadata = {
  robots: {
    index: false,           // Don't show in search results
    follow: true,           // Follow links from this page
    nocache: true,          // Don't cache
  },
};

export default function AdminPage() {
  return <div>Admin content</div>;
}
```

### Common Pages to Block
```typescript
// Auth-gated content - block from indexing
export const metadata: Metadata = {
  robots: { index: false },
};

// Duplicate content (e.g., filtered results) - block from indexing
export const metadata: Metadata = {
  robots: { index: false },
  alternates: {
    canonical: 'https://example.com/products', // Point to canonical
  },
};

// Admin/dashboard - block crawlers
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false, // Don't follow links either
  },
};
```

## Pagination and Canonicals

Proper rel links for paginated content:

```typescript
// app/blog/page.tsx
import { Metadata } from 'next';

interface Props {
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const page = parseInt(params?.page || '1', 10);
  const baseUrl = 'https://example.com/blog';

  const alternates: any = {
    canonical: page === 1 ? baseUrl : `${baseUrl}?page=${page}`,
  };

  // Add prev/next relations
  if (page > 1) {
    alternates.prev = page === 2 ? baseUrl : `${baseUrl}?page=${page - 1}`;
  }

  // Check if there's a next page
  const totalPages = await getTotalPages();
  if (page < totalPages) {
    alternates.next = `${baseUrl}?page=${page + 1}`;
  }

  return {
    title: `Blog - Page ${page}`,
    alternates,
  };
}

export default function BlogList({ searchParams }) {
  return <div>{/* paginated list */}</div>;
}
```

## Performance: Limit Sitemap Size

Google recommends max 50,000 URLs per sitemap:

```typescript
// app/sitemap.ts
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://example.com';
  const pageSize = 50000;
  const page = 0;

  // Fetch paginated results
  const posts = await db.query(
    `SELECT slug, updated_at FROM posts 
     WHERE published_at <= NOW() 
     ORDER BY updated_at DESC
     LIMIT $1 OFFSET $2`,
    [pageSize, page * pageSize]
  );

  return posts.rows.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.updated_at,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));
}
```

For multiple sitemaps, create a sitemap index:

```typescript
// app/sitemap-index.ts - If needed for >50k URLs
import { MetadataRoute } from 'next';

export default function sitemapIndex(): MetadataRoute.SitemapIndex {
  return [
    {
      url: 'https://example.com/sitemap/posts.xml',
      lastModified: new Date(),
    },
    {
      url: 'https://example.com/sitemap/categories.xml',
      lastModified: new Date(),
    },
    {
      url: 'https://example.com/sitemap/pages.xml',
      lastModified: new Date(),
    },
  ];
}
```

## Submit to Search Console

After deploying:

1. **Google Search Console**
   - Visit https://search.google.com/search-console
   - Add/verify property
   - Submit sitemap: `https://example.com/sitemap.xml`
   - Monitor indexing stats

2. **Bing Webmaster Tools**
   - Visit https://www.bing.com/webmaster
   - Add site
   - Submit sitemap

3. **Monitor in robots.txt**
   - Robots.txt points search engines to sitemap
   - Ensure sitemap URL is correct

```typescript
// app/robots.ts
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: 'https://example.com/sitemap.xml', // Key line
  };
}
```

## Crawl Budget Optimization

Reduce unnecessary crawling:

```typescript
// Block low-value pages
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

// Slow down non-critical crawlers
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', crawlDelay: 1 },
      { userAgent: 'Googlebot', crawlDelay: 0.5 },
    ],
  };
}

// Prioritize important pages
const importantPages = [
  { url: 'https://example.com/top-article', priority: 1 },
  { url: 'https://example.com/featured-product', priority: 0.9 },
];
```

## Key Takeaways

✅ Generate sitemaps from database, not hand-maintained  
✅ Dynamic sitemap reflects current content  
✅ Use `robots.ts` to guide crawlers  
✅ Block indexing for auth-gated and duplicate content  
✅ Canonical URLs and rel links for paginated content  
✅ Submit to Search Console for monitoring  
✅ Respect crawl budget by excluding low-value pages  

