---
sidebar_position: 1
title: Internationalization (i18n)
description: Support multiple languages and locales with next-intl
---

# Internationalization (i18n)

Serve your app in multiple languages using next-intl, with proper locale routing and SEO.

## Why i18n Matters

- Reach global audience
- Improve SEO (language-specific rankings)
- Better UX for non-English speakers
- Separate concerns: translations from code

## Setup with next-intl

```bash
npm install next-intl
```

### Configure next.config.js

```typescript
// next.config.ts
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({
  // ... other config
});
```

### Middleware for Locale Detection

```typescript
// middleware.ts
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  matcher: [
    '/((?!api|_next|_vercel|.*\\..*).*)',
  ],
};
```

### Define Routing Configuration

```typescript
// i18n/routing.ts
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'es', 'fr', 'de'],
  defaultLocale: 'en',
  pathStrategy: 'as-needed', // /es/about instead of /en/about
});
```

### Create Translation Files

```json
// messages/en.json
{
  "navigation": {
    "home": "Home",
    "about": "About",
    "contact": "Contact"
  },
  "hero": {
    "title": "Welcome to our site",
    "description": "The best experience online"
  }
}
```

```json
// messages/es.json
{
  "navigation": {
    "home": "Inicio",
    "about": "Acerca de",
    "contact": "Contacto"
  },
  "hero": {
    "title": "Bienvenido a nuestro sitio",
    "description": "La mejor experiencia en línea"
  }
}
```

### Use Translations in Components

```typescript
// app/[locale]/page.tsx
'use client';
import { useTranslations } from 'next-intl';

export default function HomePage() {
  const t = useTranslations('hero');

  return (
    <div>
      <h1>{t('title')}</h1>
      <p>{t('description')}</p>
    </div>
  );
}
```

### Layout with Locale

```typescript
// app/[locale]/layout.tsx
import { getMessages } from 'next-intl/server';
import { NextIntlClientProvider } from 'next-intl';

interface Props {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
```

## Dynamic Content Translation

Translate content from database:

```typescript
// lib/i18n.ts
import { getTranslations } from 'next-intl/server';

export async function getLocalizedPost(slug: string, locale: string) {
  // Fetch post with translations
  const post = await db.query(
    `SELECT * FROM posts 
     WHERE slug = $1 AND locale = $2`,
    [slug, locale]
  );

  return post.rows[0];
}

// app/[locale]/blog/[slug]/page.tsx
interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export default async function BlogPost({ params }: Props) {
  const { locale, slug } = await params;
  const post = await getLocalizedPost(slug, locale);

  if (!post) {
    notFound();
  }

  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
    </article>
  );
}
```

## Language Switcher Component

```typescript
'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const changeLanguage = (newLocale: string) => {
    // Remove current locale from pathname
    const segments = pathname.split('/').filter(s => s);
    const pathWithoutLocale = segments
      .filter(s => s !== locale)
      .join('/');

    router.push(`/${newLocale}/${pathWithoutLocale}`);
  };

  return (
    <select
      value={locale}
      onChange={(e) => changeLanguage(e.target.value)}
    >
      <option value="en">English</option>
      <option value="es">Español</option>
      <option value="fr">Français</option>
      <option value="de">Deutsch</option>
    </select>
  );
}
```

## Formatting for Locales

Format numbers, dates, currencies per locale:

```typescript
'use client';
import { useLocale } from 'next-intl';
import { useFormatter } from 'next-intl';

export default function PriceDisplay({ price }: { price: number }) {
  const format = useFormatter();
  const locale = useLocale();

  return (
    <div>
      {/* $1,234.56 (en-US) or 1.234,56 € (de-DE) */}
      {format.number(price, {
        style: 'currency',
        currency: locale === 'de' ? 'EUR' : 'USD',
      })}
    </div>
  );
}
```

## SEO for Multiple Languages

Add hreflang tags:

```typescript
// app/[locale]/layout.tsx
import { getAlternateLinks } from '@/lib/i18n';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;

  return {
    alternates: {
      canonical: `https://example.com/${locale}`,
      languages: getAlternateLinks('/'), // All locales
    },
  };
}

// lib/i18n.ts
export function getAlternateLinks(path: string) {
  const locales = ['en', 'es', 'fr', 'de'];
  return Object.fromEntries(
    locales.map(locale => [
      locale,
      `https://example.com/${locale}${path}`,
    ])
  );
}
```

## Key Takeaways

✅ Use next-intl for production i18n  
✅ Translations in JSON files, not hardcoded  
✅ Database can store localized content  
✅ Always set language for SEO (hreflang tags)  
✅ Format numbers/dates per locale  

