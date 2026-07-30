---
sidebar_position: 1
title: Why TypeScript?
---

# Why TypeScript?

TypeScript adds **type safety** to JavaScript. It catches errors before they happen.

## The Problem with JavaScript

```javascript
function getPostTitle(post) {
  return post.title; // What if post is null? What if title doesn't exist?
}

getPostTitle(null);           // Crashes!
getPostTitle({name: 'Bob'});  // Returns undefined
```

## With TypeScript

```typescript
interface Post {
  title: string;
  content: string;
  author: string;
}

function getPostTitle(post: Post): string {
  return post.title; // Type-safe!
}

getPostTitle(null);           // ERROR: Argument of type 'null' is not assignable
getPostTitle({name: 'Bob'});  // ERROR: Missing properties
```

## Benefits

✅ **Catch errors early** - Before production
✅ **Better IDE support** - Auto-completion works
✅ **Self-documenting** - Types show what data is needed
✅ **Refactoring** - Change code safely
✅ **Works with JavaScript** - Gradual adoption
✅ **Used everywhere** - Industry standard

## TypeScript vs JavaScript

| Aspect | JavaScript | TypeScript |
|--------|-----------|-----------|
| **Errors** | Runtime | Compile time |
| **Type checking** | No | Yes |
| **IDE Help** | Limited | Excellent |
| **Learning** | Easier | Slightly harder |
| **Performance** | Native | Compiled then native |

## Next Steps

Learn [Basic Types](./basic-types) to get started!
