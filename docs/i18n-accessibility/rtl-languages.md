---
sidebar_position: 3
title: RTL Languages & Cultural Localization
description: Support right-to-left languages and cultural adaptation
---

# RTL Languages & Cultural Localization

Properly support Arabic, Hebrew, and other right-to-left languages.

## RTL Language Setup

```typescript
// middleware.ts
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'es', 'ar', 'he'],
  defaultLocale: 'en',
});

// lib/i18n.ts
export const RTL_LANGUAGES = ['ar', 'he', 'fa', 'ur'];

export function isRTL(locale: string): boolean {
  return RTL_LANGUAGES.includes(locale);
}
```

## HTML Direction

```typescript
// app/[locale]/layout.tsx
import { isRTL } from '@/lib/i18n';

interface Props {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function Layout({ children, params }: Props) {
  const { locale } = await params;
  const direction = isRTL(locale) ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={direction}>
      <body>{children}</body>
    </html>
  );
}
```

## CSS for RTL

Use logical CSS properties that respect direction:

```css
/* ✅ Logical properties (work in both LTR and RTL) */
.card {
  padding-inline: 1rem; /* respects direction */
  margin-inline-start: 0.5rem; /* respects direction */
  border-inline-end: 2px solid blue;
}

/* ❌ Physical properties (ignore direction) */
.card {
  padding-left: 1rem; /* always left, wrong for RTL */
  margin-right: 0.5rem; /* always right, wrong for RTL */
}
```

### Logical Properties Reference

```css
/* Replace this... */
margin-left          /* with */ margin-inline-start
margin-right         /* with */ margin-inline-end
padding-left         /* with */ padding-inline-start
padding-right        /* with */ padding-inline-end
text-align: left     /* with */ text-align: start
text-align: right    /* with */ text-align: end
float: left          /* with */ float: inline-start
float: right         /* with */ float: inline-end
border-left          /* with */ border-inline-start
border-right         /* with */ border-inline-end
```

### Tailwind RTL Support

```typescript
// tailwind.config.ts
export default {
  plugins: [
    require('tailwindcss-rtl'),
  ],
};

// In components
<div className="rtl:flex-row-reverse flex gap-4">
  {/* flex-row in LTR, flex-row-reverse in RTL */}
</div>
```

## Flexbox and Grid in RTL

```typescript
export default function Navbar({ locale }: Props) {
  const direction = isRTL(locale) ? 'rtl' : 'ltr';

  return (
    <nav style={{ display: 'flex', direction }}>
      <div>Logo</div>
      <div style={{ marginInlineStart: 'auto' }}>
        {/* Automatically positions right in LTR, left in RTL */}
      </div>
    </nav>
  );
}
```

## Transform and Flip Icons

```typescript
'use client';
import { useLocale } from 'next-intl';
import { isRTL } from '@/lib/i18n';

export default function ArrowIcon() {
  const locale = useLocale();
  const shouldFlip = isRTL(locale);

  return (
    <svg
      style={{
        transform: shouldFlip ? 'scaleX(-1)' : 'none',
      }}
    >
      {/* Arrow pointing right → left in RTL */}
    </svg>
  );
}
```

## Content Mirroring

Some images/content should be mirrored for RTL:

```typescript
export default function FeatureImage({ locale }: Props) {
  const direction = isRTL(locale) ? 'rtl' : 'ltr';

  return (
    <img
      src="/feature-image.png"
      style={{
        transform: direction === 'rtl' ? 'scaleX(-1)' : 'none',
      }}
      alt="Feature"
    />
  );
}
```

## Cultural Adaptation Beyond Language

Translation is words. Localization includes:

```typescript
// Messages per locale can include cultural differences
// messages/en.json
{
  "greeting": "Hello",
  "currency": "$",
  "date_format": "MM/DD/YYYY"
}

// messages/ar.json
{
  "greeting": "مرحبا",
  "currency": "ر.ع.‏",
  "date_format": "DD/MM/YYYY"
}

// messages/ja.json
{
  "greeting": "こんにちは",
  "currency": "¥",
  "date_format": "YYYY年MM月DD日"
}
```

## Testing RTL

```typescript
// Test with different locales
describe('RTL Support', () => {
  it('displays RTL layout for Arabic', () => {
    render(
      <Page locale="ar" />
    );
    
    const html = document.documentElement;
    expect(html.dir).toBe('rtl');
    expect(html.lang).toBe('ar');
  });

  it('flexes in correct direction', () => {
    const { container } = render(
      <Navbar locale="ar" />
    );
    
    const nav = container.querySelector('nav');
    expect(nav).toHaveStyle({ direction: 'rtl' });
  });
});
```

## Key Takeaways

✅ RTL requires HTML dir attribute  
✅ Use logical CSS (inline-start, inline-end)  
✅ Test with actual RTL speakers  
✅ Localization ≠ Translation (cultural context matters)  
✅ Mirror icons and images when appropriate  

