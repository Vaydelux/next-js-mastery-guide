---
sidebar_position: 4
title: Folder Structure & Organization
---

import FolderStructure from '../../src/components/FolderStructure';

# 📁 Folder Structure

A well-organized project is easy to maintain and scale. Let's create a professional folder structure.

## Recommended Structure

<FolderStructure structure={`blog-app/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Home page
│   │
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   └── logout/
│   │       └── route.ts
│   │
│   ├── posts/
│   │   ├── page.tsx            # All posts listing
│   │   ├── [id]/
│   │   │   └── page.tsx        # Single post detail
│   │   └── create/
│   │       └── page.tsx        # Create post form
│   │
│   ├── dashboard/
│   │   └── page.tsx            # User dashboard
│   │
│   └── api/
│       ├── auth/
│       │   ├── login/
│       │   │   └── route.ts
│       │   ├── register/
│       │   │   └── route.ts
│       │   └── logout/
│       │       └── route.ts
│       │
│       ├── posts/
│       │   ├── route.ts        # GET /api/posts, POST
│       │   ├── [id]/
│       │   │   └── route.ts    # GET, PUT, DELETE
│       │   └── search/
│       │       └── route.ts    # GET search
│       │
│       └── comments/
│           ├── route.ts        # GET, POST comments
│           └── [id]/
│               └── route.ts    # GET, PUT, DELETE
│
├── components/
│   ├── PostCard.tsx
│   ├── PostForm.tsx
│   ├── Comments.tsx
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   └── ui/
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── Modal.tsx
│       └── LoadingSpinner.tsx
│
├── lib/
│   ├── db.ts                   # Database connection
│   ├── dbConnect.ts            # Database query helper
│   ├── env.ts                  # Environment variables
│   ├── api-response.ts         # API response helpers
│   ├── auth.ts                 # Authentication logic
│   ├── validation.ts           # Input validation
│   ├── slugify.ts              # Generate URL slugs
│   └── utils.ts                # General utilities
│
├── types/
│   └── index.ts                # TypeScript interfaces
│
├── hooks/
│   ├── useAuth.ts              # Authentication hook
│   ├── usePosts.ts             # Posts data hook
│   └── useForm.ts              # Form handling hook
│
├── middleware/
│   └── auth.ts                 # Authentication middleware
│
├── database/
│   └── schema.sql              # Database schema
│
├── public/
│   └── images/
│
├── styles/
│   └── globals.css
│
├── .env.local                  # Environment variables (DON'T COMMIT)
├── .gitignore
├── package.json
├── tsconfig.json
├── next.config.js
├── postcss.config.js
├── tailwind.config.js
├── eslint.config.js
└── README.md`} />

## Folder Explanations

### `/app` - Pages and Routes
- **`page.tsx`** - UI components and pages
- **`route.ts`** - API endpoints
- **`layout.tsx`** - Shared layouts
- **`(auth)`** - Grouped routes (parentheses hide from URL)

### `/components` - Reusable UI Components
- **Self-contained** - Include their own styling and logic
- **Composable** - Combine to build pages
- **Testable** - Each component has a single responsibility

Examples:
```
PostCard.tsx    - Displays a single post
PostForm.tsx    - Form for creating/editing posts
Comments.tsx    - Displays and manages comments
Navbar.tsx      - Navigation header
```

### `/lib` - Utilities and Helpers
- **Database** - Connection and query functions
- **Auth** - Authentication logic
- **Validation** - Input checking
- **Utilities** - Common functions

**Rule**: No React components in `/lib` - pure functions only

### `/types` - TypeScript Definitions
```typescript
// All interfaces and types in one place
export interface Post {
  id: number;
  title: string;
  content: string;
  // ...
}
```

### `/hooks` - React Hooks
Custom hooks for reusable logic:
```typescript
// useAuth.ts - Authentication state
export function useAuth() {
  const [user, setUser] = useState(null);
  // ...
  return { user, login, logout };
}

// usePosts.ts - Posts data fetching
export function usePosts() {
  const [posts, setPosts] = useState([]);
  // ...
  return { posts, loading, error };
}
```

### `/middleware` - Next.js Middleware
Handle cross-cutting concerns before routes:
```typescript
// Protect routes, add headers, logging, etc.
```

### `/database` - Database Files
- `schema.sql` - Table definitions
- `seed.sql` - Sample data (optional)

### `/public` - Static Files
Images, fonts, and other static assets served directly.

## File Naming Conventions

### Components
```
PascalCase - MyComponent.tsx
├── MyComponent.tsx
├── MyComponent.module.css
└── index.ts (if exporting multiple)
```

### Functions/Utilities
```
camelCase - fetchPosts.ts, validateEmail.ts
```

### Pages/Routes
```
kebab-case in URL, but files use [id].tsx
/app/blog/page.tsx       → /blog
/app/blog/[id]/page.tsx  → /blog/123
```

## Example: Post Management Flow

```
User visits homepage
        ↓
/app/page.tsx renders
        ↓
Uses usePosts() hook
        ↓
Calls GET /api/posts
        ↓
/app/api/posts/route.ts queries database
        ↓
Returns JSON to component
        ↓
Component displays posts using <PostCard />
```

## Creating a New Feature

When adding a feature, follow this pattern:

1. **Define Types** (`types/index.ts`)
   ```typescript
   interface NewThing { }
   ```

2. **Create Utilities** (`lib/new-thing.ts`)
   ```typescript
   export function helpWithNewThing() { }
   ```

3. **Create Hook** (`hooks/useNewThing.ts`)
   ```typescript
   export function useNewThing() { }
   ```

4. **Create Component** (`components/NewThingComponent.tsx`)
   ```typescript
   export function NewThingComponent() { }
   ```

5. **Create API** (`app/api/new-thing/route.ts`)
   ```typescript
   export async function GET(req) { }
   ```

6. **Create Page** (`app/new-thing/page.tsx`)
   ```typescript
   export default function Page() { }
   ```

## Best Practices

✅ **One thing per file** - A component, utility, or type  
✅ **Clear names** - Names should describe purpose  
✅ **Logical grouping** - Related files together  
✅ **No circular imports** - Causes issues  
✅ **Tests colocated** - `Component.test.tsx` next to `Component.tsx`  

## Initial Setup

Create all folders:
```bash
mkdir -p app/{api/{auth,posts,comments},\(auth\)/{login,register},posts/{create,\[id\]},dashboard} \
         components/ui \
         lib hooks middleware \
         types database public/images \
         styles
```

## Checklist

- ✅ Folder structure created
- ✅ Understand each folder's purpose
- ✅ Naming conventions clear
- ✅ Ready to start building components

## Next Step

Let's implement the [Read Operation](./read-operation) - fetching and displaying posts!
