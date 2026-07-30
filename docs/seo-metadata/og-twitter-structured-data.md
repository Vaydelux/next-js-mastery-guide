---
sidebar_position: 2
title: OpenGraph, Twitter Cards & Structured Data
description: Generate dynamic social previews and semantic data markup
---

# OpenGraph, Twitter Cards & Structured Data

Make your content shine on social media and search engines with rich previews and semantic markup.

## OpenGraph Metadata

OpenGraph tags control how your page appears when shared on Facebook, LinkedIn, etc.

### Static OpenGraph

```typescript
// app/page.tsx
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Amazing Blog Post',
  description: 'A deep dive into React patterns',
  openGraph: {
    title: 'My Amazing Blog Post',
    description: 'A deep dive into React patterns',
    url: 'https://example.com/blog/react-patterns',
    siteName: 'My Blog',
    images: [
      {
        url: 'https://example.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Blog post preview',
      },
    ],
    type: 'website',
  },
};
```

### Dynamic OpenGraph with Data

```typescript
// app/blog/[slug]/page.tsx
import { Metadata } from 'next';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostFromDB(slug);
  
  if (!post) {
    return { title: 'Not Found' };
  }

  const canonicalUrl = `https://example.com/blog/${slug}`;

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: canonicalUrl,
      type: 'article',
      publishedTime: post.publishedAt,
      authors: [post.author.name],
      images: [
        {
          url: post.ogImage || '/default-og.png',
          width: 1200,
          height: 630,
        },
      ],
    },
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

export default function BlogPost({ params }) {
  return <article>{/* content */}</article>;
}
```

## Dynamic OG Images with ImageResponse

Generate OG images on-the-fly as React components:

```typescript
// app/blog/[slug]/opengraph-image.tsx
import { ImageResponse } from 'next/og';

export const runtime = 'nodejs'; // Required for ImageResponse
export const alt = 'Blog post preview';
export const size = {
  width: 1200,
  height: 630,
};

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function OGImage({ params }: Props) {
  const { slug } = await params;
  
  // Fetch post data
  const post = await fetch(
    `${process.env.API_URL}/api/posts/${slug}`
  ).then(r => r.json());

  if (!post) {
    return new ImageResponse(<div>Post not found</div>, { ...size });
  }

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          backgroundColor: '#0f172a',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px',
          color: 'white',
          fontFamily: 'system-ui',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            maxWidth: '900px',
          }}
        >
          {/* Category badge */}
          <div
            style={{
              fontSize: '20px',
              color: '#60a5fa',
              fontWeight: 600,
            }}
          >
            {post.category}
          </div>

          {/* Title */}
          <h1
            style={{
              fontSize: '60px',
              fontWeight: 700,
              margin: 0,
              lineHeight: 1.2,
            }}
          >
            {post.title}
          </h1>

          {/* Excerpt */}
          <p
            style={{
              fontSize: '24px',
              opacity: 0.8,
              margin: 0,
            }}
          >
            {post.excerpt}
          </p>

          {/* Author and date */}
          <div
            style={{
              display: 'flex',
              gap: '40px',
              fontSize: '18px',
              marginTop: '20px',
            }}
          >
            <div>By {post.author}</div>
            <div>{new Date(post.publishedAt).toLocaleDateString()}</div>
          </div>
        </div>
      </div>
    ),
    size
  );
}
```

## Twitter Cards

Control appearance on Twitter/X:

```typescript
export const metadata: Metadata = {
  title: 'Check out this article',
  description: 'A must-read',
  twitter: {
    card: 'summary_large_image',
    title: 'Check out this article',
    description: 'A must-read',
    creator: '@yourhandle',
    images: ['https://example.com/twitter-image.png'],
  },
};
```

**Card Types:**
- `summary` - Title, description, thumbnail
- `summary_large_image` - Larger image prominent
- `player` - For embedded media

## JSON-LD Structured Data

Help search engines understand your content with semantic markup:

```typescript
// app/blog/[slug]/page.tsx
import { Metadata } from 'next';
import { Script } from 'next/script';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPostFromDB((await params).slug);
  return { title: post.title };
}

export default async function BlogPost({ params }: Props) {
  const post = await getPostFromDB((await params).slug);

  // Structured data for Google
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      '@type': 'Person',
      name: post.author.name,
      url: post.author.url,
    },
    publisher: {
      '@type': 'Organization',
      name: 'My Blog',
      logo: {
        '@type': 'ImageObject',
        url: 'https://example.com/logo.png',
      },
    },
  };

  return (
    <>
      {/* Inject JSON-LD as script */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <article>
        <h1>{post.title}</h1>
        {/* Content */}
      </article>
    </>
  );
}
```

## Common Schema.org Types

### Article
```typescript
const schema = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Article title',
  description: 'Summary',
  image: 'https://example.com/image.jpg',
  datePublished: '2024-01-15',
  author: { '@type': 'Person', name: 'Author Name' },
};
```

### Product
```typescript
const schema = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Product Name',
  image: ['https://example.com/photo1.jpg'],
  description: 'Product description',
  brand: { '@type': 'Brand', name: 'Brand Name' },
  offers: {
    '@type': 'Offer',
    url: 'https://example.com/product',
    priceCurrency: 'USD',
    price: '19.99',
  },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: 4.5,
    reviewCount: 89,
  },
};
```

### FAQPage
```typescript
const schema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What is...?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The answer is...',
      },
    },
  ],
};
```

## Canonical URLs - Prevent Duplicate Content

Handle paginated, filtered, or duplicate content:

```typescript
export const metadata: Metadata = {
  title: 'Blog Posts',
  description: 'Latest articles',
  alternates: {
    // Tells search engines the canonical URL
    canonical: 'https://example.com/blog',
  },
};

// For paginated content:
// Page 2 should canonical to page 1 or self depending on strategy
export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const page = searchParams?.page || '1';
  
  return {
    alternates: {
      // Canonical points to self for each page
      canonical: `https://example.com/blog?page=${page}`,
    },
  };
}
```

## Key Takeaways

✅ OpenGraph controls social media preview  
✅ ImageResponse generates dynamic OG images as React components  
✅ JSON-LD structured data helps search engines understand content  
✅ Schema.org types signal content type (Article, Product, FAQPage)  
✅ Canonical URLs prevent duplicate content penalties  
✅ Dynamic metadata fetches data server-side for accuracy  

