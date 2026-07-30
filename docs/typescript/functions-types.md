---
sidebar_position: 3
title: Functions with Types
---

# Functions with TypeScript

## Function Parameters

```typescript
function addNumbers(a: number, b: number): number {
  return a + b;
}

addNumbers(5, 10);      // OK: 15
addNumbers("5", "10");  // ERROR!
```

## Return Types

```typescript
// Explicit return type
function getPost(id: number): string {
  return `Post ${id}`;
}

// Void (no return)
function logMessage(message: string): void {
  console.log(message);
}

// Optional return
function findPost(id: number): string | null {
  if (id === 1) return "Found";
  return null;
}
```

## Arrow Functions

```typescript
const multiply = (a: number, b: number): number => a * b;

const greet = (name: string): void => {
  console.log(`Hello, ${name}`);
};
```

## Optional Parameters

```typescript
function createPost(title: string, content?: string): void {
  console.log(title);
  console.log(content || "No content");
}

createPost("Hello");           // OK
createPost("Hello", "Body");   // OK
```

## Default Parameters

```typescript
function updateStatus(status: string = "draft"): void {
  console.log(`Status: ${status}`);
}

updateStatus();         // "draft"
updateStatus("published"); // "published"
```

## Next Steps

Learn about [Interfaces & Types](./interfaces-types)
