---
sidebar_position: 4
title: Pages and Layouts
---

# Pages and Layouts

## Page Component

A **page** is UI unique to a route.

```typescript
// app/page.tsx (homepage)
export default function Home() {
  return <main>Welcome!</main>;
}

// app/about/page.tsx (about page)
export default function About() {
  return <main>About us</main>;
}
```

## Layout Component

A **layout** is UI shared across multiple routes.

```typescript
// app/layout.tsx (applied to all pages)
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>Site Header</header>
        {children}
        <footer>Site Footer</footer>
      </body>
    </html>
  );
}
```

## Nested Layouts

```
app/
├── layout.tsx              (root)
└── blog/
    ├── layout.tsx          (blog section)
    └── [id]/
        └── page.tsx        (blog post)
```

The blog post gets:
1. Root layout
2. Blog layout
3. Blog post page

## Metadata

Define SEO and page info:

```typescript
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Blog",
  description: "A blog about web development",
};

export default function RootLayout({ children }) {
  return <html>{children}</html>;
}
```

## Next Steps

Learn [Components in Next.js](./components-in-nextjs)
