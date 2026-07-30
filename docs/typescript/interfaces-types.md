---
sidebar_position: 4
title: Interfaces & Type Aliases
---

# Interfaces & Type Aliases

## Interfaces

Define the shape of objects:

```typescript
interface Post {
  id: number;
  title: string;
  content: string;
  author: string;
  createdAt: Date;
}

const myPost: Post = {
  id: 1,
  title: "Hello",
  content: "World",
  author: "Alice",
  createdAt: new Date(),
};
```

## Optional Properties

```typescript
interface Post {
  id: number;
  title: string;
  content?: string;  // Optional
  tags?: string[];   // Optional array
}

const post1: Post = { id: 1, title: "Hello" }; // OK
const post2: Post = { id: 1, title: "Hello", content: "Body" }; // OK
```

## Type Aliases

Similar to interfaces but more flexible:

```typescript
type PostStatus = "draft" | "published" | "archived";

type Post = {
  id: number;
  title: string;
  status: PostStatus;
};

const post: Post = {
  id: 1,
  title: "Hello",
  status: "published",
};
```

## Interfaces vs Type Aliases

| Feature | Interface | Type |
|---------|-----------|------|
| Objects | Yes | Yes |
| Unions | No | Yes |
| Primitives | No | Yes |
| Extension | extends | & |
| Declaration merge | Yes | No |

## Next Steps

Apply these concepts to your app!
