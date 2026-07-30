---
sidebar_position: 2
title: Common Patterns
---

# 🔄 Common Patterns

Reusable patterns you'll use throughout your application.

## API Response Pattern

```typescript
// Success response
{
  "success": true,
  "data": { /* your data */ },
  "message": "Operation successful"
}

// Error response
{
  "success": false,
  "error": "Error message",
  "message": "Something went wrong"
}
```

## Async Data Fetching

```typescript
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);

useEffect(() => {
  const fetch = async () => {
    try {
      const response = await fetch('/api/endpoint');
      const result = await response.json();
      setData(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  fetch();
}, []);

// Use: { data, loading, error }
```

## Error Handling in API Routes

```typescript
export async function GET() {
  try {
    // Your logic
    return successResponse(data);
  } catch (error: any) {
    console.error('Error:', error);
    return errorResponse(error.message, { status: 500 });
  }
}
```

## Form Submission

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    const response = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error);
    }

    // Success
    router.push(`/posts/${result.data.id}`);
  } catch (error: any) {
    setError(error.message);
  } finally {
    setLoading(false);
  }
};
```

## Conditional Rendering

```typescript
// Loading state
{loading && <LoadingSpinner />}

// Error state
{error && <div className="text-red-600">{error}</div>}

// Empty state
{!loading && data.length === 0 && <p>No data found</p>}

// Success state
{!loading && data.length > 0 && (
  <div>{/* render data */}</div>
)}
```

## Pagination

```typescript
const handleNextPage = () => setPage(page + 1);
const handlePrevPage = () => page > 1 && setPage(page - 1);

{pagination.page > 1 && (
  <button onClick={handlePrevPage}>Previous</button>
)}

{pagination.page < pagination.pages && (
  <button onClick={handleNextPage}>Next</button>
)}
```

## Search/Filter Pattern

```typescript
const [query, setQuery] = useState('');
const [results, setResults] = useState([]);

const handleSearch = async (searchTerm: string) => {
  if (!searchTerm) {
    setResults([]);
    return;
  }

  const response = await fetch(`/api/search?q=${encodeURIComponent(searchTerm)}`);
  const data = await response.json();
  setResults(data.data);
};
```

## Protected Route Pattern

```typescript
// Hook to check auth
function useRequireAuth() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const response = await fetch('/api/auth/me');
      if (!response.ok) {
        router.push('/login');
      }
      setIsLoading(false);
    };

    checkAuth();
  }, [router]);

  return isLoading;
}

// Use in page
export default function ProtectedPage() {
  const isLoading = useRequireAuth();

  if (isLoading) return <LoadingSpinner />;

  return <div>Protected content</div>;
}
```

## Input Validation

```typescript
const errors: Record<string, string> = {};

if (!formData.title) {
  errors.title = 'Title is required';
}

if (formData.title.length < 3) {
  errors.title = 'Title must be at least 3 characters';
}

if (!formData.email.includes('@')) {
  errors.email = 'Invalid email format';
}

// Use: display errors next to inputs
```

## Debouncing Search

```typescript
import { useState, useEffect } from 'react';

export function useDebounce(value: string, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

// Use:
const [search, setSearch] = useState('');
const debouncedSearch = useDebounce(search);

useEffect(() => {
  if (debouncedSearch) {
    // Perform search
  }
}, [debouncedSearch]);
```

## Modal Pattern

```typescript
const [isOpen, setIsOpen] = useState(false);

return (
  <>
    <button onClick={() => setIsOpen(true)}>Open</button>

    {isOpen && (
      <div className="fixed inset-0 bg-black/50">
        <div className="bg-white p-6 rounded max-w-md mx-auto mt-20">
          <h2>Modal Title</h2>
          <p>Modal content</p>
          <button onClick={() => setIsOpen(false)}>Close</button>
        </div>
      </div>
    )}
  </>
);
```

## Confirmation Dialog

```typescript
const [confirmOpen, setConfirmOpen] = useState(false);

const handleDelete = async () => {
  const response = await fetch(`/api/posts/${id}`, {
    method: 'DELETE',
  });

  if (response.ok) {
    router.push('/posts');
  }

  setConfirmOpen(false);
};

{confirmOpen && (
  <div>
    <p>Are you sure?</p>
    <button onClick={handleDelete} className="bg-red-600">
      Delete
    </button>
    <button onClick={() => setConfirmOpen(false)}>Cancel</button>
  </div>
)}
```

## CSV Export Pattern

```typescript
function exportToCSV(data: any[], filename = 'export.csv') {
  const csv = [
    Object.keys(data[0]).join(','),
    ...data.map(row =>
      Object.values(row).map(val =>
        typeof val === 'string' && val.includes(',')
          ? `"${val}"`
          : val
      ).join(',')
    )
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
}
```

## Key Takeaways

✅ Consistent error handling  
✅ Reusable patterns = less code  
✅ User feedback always  
✅ Validation before submission  
✅ Loading and error states  
