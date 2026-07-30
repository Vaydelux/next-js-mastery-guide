---
sidebar_position: 1
title: Testing & Quality Assurance
---

# Testing & Quality Assurance

Testing ensures your code works correctly and prevents bugs in production.

## Why Testing Matters

- **Catch bugs early** - Before users find them
- **Confidence** - Deploy without fear
- **Refactoring safety** - Change code safely
- **Documentation** - Tests show how code should work
- **Regression prevention** - Prevent old bugs from returning

## Testing Pyramid

```
        E2E Tests (5%)
       UI/Integration Tests (15%)
         Unit Tests (80%)
```

Focus on unit tests, then add integration and E2E tests.

## Types of Tests

### Unit Tests
Test individual functions in isolation.

```javascript
// sum.js
export function sum(a, b) {
  return a + b;
}

// sum.test.js
import { sum } from './sum';

test('adds two numbers', () => {
  expect(sum(2, 3)).toBe(5);
});

test('handles negative numbers', () => {
  expect(sum(-1, 1)).toBe(0);
});

test('handles decimals', () => {
  expect(sum(0.1, 0.2)).toBeCloseTo(0.3);
});
```

### Integration Tests
Test how multiple parts work together.

```javascript
// Test database + API endpoint
test('POST /api/posts creates new post', async () => {
  const response = await fetch('/api/posts', {
    method: 'POST',
    body: JSON.stringify({ title: 'Test', content: 'Test' })
  });
  
  expect(response.status).toBe(201);
  
  const post = await response.json();
  expect(post.id).toBeDefined();
  expect(post.title).toBe('Test');
});
```

### End-to-End Tests (E2E)
Test complete user flows.

```javascript
// Test entire user journey
test('User can create, edit, and delete post', async () => {
  // Navigate to create post page
  await page.goto('http://localhost:3000/create');
  
  // Fill form
  await page.fill('input[name="title"]', 'My Post');
  await page.fill('textarea[name="content"]', 'Content');
  
  // Submit
  await page.click('button[type="submit"]');
  
  // Verify post appears
  await expect(page).toHaveURL('/posts/1');
  await expect(page.locator('h1')).toContainText('My Post');
  
  // Edit post
  await page.click('button:has-text("Edit")');
  await page.fill('input[name="title"]', 'Updated Post');
  await page.click('button[type="submit"]');
  
  // Verify update
  await expect(page.locator('h1')).toContainText('Updated Post');
  
  // Delete post
  await page.click('button:has-text("Delete")');
  await page.click('button:has-text("Confirm")');
  
  // Verify deletion
  await expect(page).toHaveURL('/posts');
  await expect(page.locator('text=My Post')).not.toBeVisible();
});
```

## Testing Frameworks

### Vitest (Recommended for Next.js)
```javascript
import { describe, it, expect, beforeEach } from 'vitest';

describe('Calculator', () => {
  describe('add', () => {
    it('adds positive numbers', () => {
      expect(2 + 3).toBe(5);
    });

    it('adds negative numbers', () => {
      expect(-1 + -2).toBe(-3);
    });
  });

  describe('subtract', () => {
    it('subtracts numbers', () => {
      expect(5 - 3).toBe(2);
    });
  });
});
```

### Jest
```javascript
describe('User API', () => {
  beforeEach(() => {
    // Setup before each test
    jest.clearAllMocks();
  });

  it('fetches user data', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve({ id: 1, name: 'Alice' })
      })
    );

    const data = await fetchUser(1);
    expect(data.name).toBe('Alice');
    expect(global.fetch).toHaveBeenCalledWith('/api/users/1');
  });
});
```

## Mocking & Test Doubles

### Mocking Functions
```javascript
import { vi } from 'vitest';

// Mock fetch
global.fetch = vi.fn();

it('handles API error', async () => {
  global.fetch.mockRejectedValueOnce(new Error('Network error'));
  
  const result = await getUserData();
  expect(result).toBeNull();
});

// Mock module
vi.mock('./database', () => ({
  query: vi.fn().mockResolvedValue([])
}));
```

### Spying on Methods
```javascript
const spy = vi.spyOn(console, 'log');

logMessage('test');

expect(spy).toHaveBeenCalledWith('test');
expect(spy).toHaveBeenCalledTimes(1);

spy.mockRestore();  // Restore original
```

## Test React Components

```javascript
import { render, screen, fireEvent } from '@testing-library/react';
import { PostCard } from './PostCard';

describe('PostCard', () => {
  it('renders post title', () => {
    const post = { id: 1, title: 'Test Post', content: 'Content' };
    
    render(<PostCard post={post} />);
    
    expect(screen.getByText('Test Post')).toBeInTheDocument();
  });

  it('handles delete click', () => {
    const onDelete = vi.fn();
    const post = { id: 1, title: 'Test', content: 'Content' };
    
    render(<PostCard post={post} onDelete={onDelete} />);
    
    fireEvent.click(screen.getByText('Delete'));
    
    expect(onDelete).toHaveBeenCalledWith(1);
  });

  it('renders edit button', () => {
    const post = { id: 1, title: 'Test', content: 'Content', author: { canEdit: true } };
    
    render(<PostCard post={post} />);
    
    expect(screen.getByText('Edit')).toBeInTheDocument();
  });
});
```

## Test Coverage

```javascript
// vitest.config.js
export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'dist/']
    }
  }
});
```

Run coverage:
```bash
vitest run --coverage
```

Aim for:
- **Statements**: 80%+
- **Branches**: 75%+
- **Functions**: 80%+
- **Lines**: 80%+

## Common Testing Patterns

### Test API Endpoints
```javascript
import { describe, it, expect } from 'vitest';

describe('POST /api/posts', () => {
  it('creates post with valid data', async () => {
    const response = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test', content: 'Test' })
    });
    
    expect(response.status).toBe(201);
    const post = await response.json();
    expect(post.title).toBe('Test');
  });

  it('rejects invalid data', async () => {
    const response = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '' })  // Missing content
    });
    
    expect(response.status).toBe(400);
    const error = await response.json();
    expect(error.message).toContain('content is required');
  });
});
```

### Test Database Operations
```javascript
describe('Post Database', () => {
  beforeEach(async () => {
    // Clear database before each test
    await db.query('DELETE FROM posts');
  });

  it('creates and retrieves post', async () => {
    const post = await Post.create({
      title: 'Test',
      content: 'Content',
      authorId: 1
    });

    const retrieved = await Post.findById(post.id);
    expect(retrieved.title).toBe('Test');
  });

  it('updates post', async () => {
    const post = await Post.create({ title: 'Old', content: 'C', authorId: 1 });
    
    await Post.update(post.id, { title: 'New' });
    
    const updated = await Post.findById(post.id);
    expect(updated.title).toBe('New');
  });

  it('deletes post', async () => {
    const post = await Post.create({ title: 'Delete me', content: 'C', authorId: 1 });
    
    await Post.delete(post.id);
    
    const found = await Post.findById(post.id);
    expect(found).toBeUndefined();
  });
});
```

## Best Practices

1. **Test behavior, not implementation** - Don't test how code works, test what it does
2. **Keep tests simple** - One assertion per test when possible
3. **Use descriptive names** - Test names should explain what they test
4. **DRY principle** - Extract common setup into functions
5. **Avoid test interdependence** - Each test should be independent
6. **Mock external dependencies** - Don't call real APIs in tests
7. **Test edge cases** - Empty inputs, null values, limits

## Running Tests

```bash
# Run all tests
npm test

# Run specific file
npm test post.test.js

# Watch mode (auto-rerun)
npm test -- --watch

# Coverage report
npm test -- --coverage

# UI dashboard
npm test -- --ui
```

## Next Steps

Learn [Advanced Testing Patterns](./advanced-patterns) for complex scenarios.
