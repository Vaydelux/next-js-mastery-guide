---
sidebar_position: 1
title: Client State Stores (Zustand/Jotai)
description: Lightweight state management with Zustand and Jotai for client-side state
---

# Client State Stores (Zustand/Jotai)

Manage client-side state with minimal boilerplate using Zustand or Jotai, keeping state logic out of components.

## When to Use Client State

Client state lives in the browser and manages UI behavior:

```typescript
// ✅ Client state
- User theme preference (dark/light)
- Form draft data (unsaved)
- UI toggles (sidebar open/closed)
- Modal visibility
- Filter selections
- Pagination page number
- Sorting direction

// ❌ NOT client state (use Server Components or Server Actions)
- User authentication
- Product inventory
- Posts from database
- User permissions
- Billing information
```

## Zustand - Minimalist Store

Zustand requires zero boilerplate and compiles to minimal bundle size.

### Basic Store

```typescript
// lib/store.ts
import { create } from 'zustand';

interface ThemeStore {
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeStore>((set) => ({
  theme: 'light',
  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set((state) => ({
    theme: state.theme === 'light' ? 'dark' : 'light',
  })),
}));
```

### Using in Components

```typescript
'use client';
import { useThemeStore } from '@/lib/store';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <button onClick={toggleTheme}>
      Current: {theme} → Click to toggle
    </button>
  );
}
```

### Async Actions

Handle async operations like API calls:

```typescript
// lib/store.ts
interface UserStore {
  user: User | null;
  loading: boolean;
  error: string | null;
  fetchUser: (id: string) => Promise<void>;
}

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  loading: false,
  error: null,
  
  fetchUser: async (id: string) => {
    set({ loading: true, error: null });
    
    try {
      const response = await fetch(`/api/users/${id}`);
      if (!response.ok) throw new Error('Failed to fetch');
      
      const user = await response.json();
      set({ user, loading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Unknown error',
        loading: false,
      });
    }
  },
}));
```

### Middleware - Persistence

Save state to localStorage:

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeStore {
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

export const useThemeStore = create<ThemeStore>(
  persist(
    (set) => ({
      theme: 'light',
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'theme-storage', // localStorage key
      partialize: (state) => ({ theme: state.theme }), // Only persist theme
    }
  )
);
```

**Important:** Only use localStorage for non-critical state (theme, preferences). Never store auth tokens, sensitive data, or server truth in localStorage.

### Combining Multiple Stores

```typescript
'use client';
import { useThemeStore } from '@/lib/store/theme';
import { useUserStore } from '@/lib/store/user';

export default function App() {
  const theme = useThemeStore((state) => state.theme);
  const user = useUserStore((state) => state.user);

  return (
    <div data-theme={theme}>
      {user ? <UserProfile /> : <LoginForm />}
    </div>
  );
}
```

### Devtools Middleware

Debug state changes:

```typescript
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export const useStore = create<Store>(
  devtools(
    (set) => ({
      // state and actions
    }),
    { name: 'MyStore' }
  )
);
```

## Jotai - Atomic State

Jotai uses atoms for more granular reactivity (useful for complex forms).

### Basic Atom

```typescript
// lib/atoms.ts
import { atom } from 'jotai';

export const themeAtom = atom<'light' | 'dark'>('light');
export const pageAtom = atom(1);
export const filterAtom = atom<string[]>([]);
```

### Using Atoms in Components

```typescript
'use client';
import { useAtom } from 'jotai';
import { themeAtom, pageAtom } from '@/lib/atoms';

export default function Pagination() {
  const [page, setPage] = useAtom(pageAtom);

  return (
    <div>
      <p>Page: {page}</p>
      <button onClick={() => setPage(p => p + 1)}>Next</button>
    </div>
  );
}
```

### Derived Atoms

Create atoms from other atoms:

```typescript
// lib/atoms.ts
const firstNameAtom = atom('');
const lastNameAtom = atom('');

// Derived atom (computed)
export const fullNameAtom = atom(
  (get) => `${get(firstNameAtom)} ${get(lastNameAtom)}`
);

// Can write to derived atoms too
export const setFullNameAtom = atom(
  null,
  (get, set, fullName: string) => {
    const [first, last] = fullName.split(' ');
    set(firstNameAtom, first);
    set(lastNameAtom, last);
  }
);
```

### Async Atoms

Fetch data into atoms:

```typescript
import { atom } from 'jotai';

const userIdAtom = atom('123');

export const userAtom = atom(async (get) => {
  const userId = get(userIdAtom);
  const response = await fetch(`/api/users/${userId}`);
  return response.json();
});

// Component
'use client';
import { Suspense } from 'react';
import { useAtomValue } from 'jotai';
import { userAtom } from '@/lib/atoms';

function UserProfile() {
  const user = useAtomValue(userAtom); // Suspends while loading
  return <div>{user.name}</div>;
}

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UserProfile />
    </Suspense>
  );
}
```

## Zustand vs Jotai

| Aspect | Zustand | Jotai |
|--------|---------|-------|
| **Philosophy** | Single store | Atomic (many atoms) |
| **Bundle size** | Tiny (2.3kb) | Tiny (2.9kb) |
| **Learning curve** | Easy | Medium |
| **Performance** | Excellent | Excellent |
| **DevTools** | Yes | Yes |
| **SSR ready** | ✅ | ✅ |
| **Persistence** | Built-in | Via atoms |
| **Complex forms** | Good | Better |
| **Multiple stores** | Pattern | Natural |

## Key Takeaways

✅ Client state ≠ Server data. Keep them separate.  
✅ Zustand for simple stores (theme, UI toggles)  
✅ Jotai for atomic, fine-grained reactivity  
✅ Never store sensitive data (auth tokens) in client state  
✅ Use Server Components for data that comes from database  
✅ Persist only non-critical state (never auth)  

