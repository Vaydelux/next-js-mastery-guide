---
sidebar_position: 2
title: Basic Types
---

# Basic Types in TypeScript

## Primitive Types

```typescript
// String
let name: string = "Alice";
name = 123; // ERROR!

// Number
let age: number = 25;
age = "thirty"; // ERROR!

// Boolean
let isPublished: boolean = true;
isPublished = "yes"; // ERROR!

// Any (avoid!)
let anything: any = "could be anything";
anything = 123; // OK but not recommended

// Unknown (safer than any)
let unknown: unknown = "something";
let test: string = unknown; // ERROR: must check first
```

## Collections

```typescript
// Array
let numbers: number[] = [1, 2, 3];
let posts: Array<string> = ["post1", "post2"];

// Tuple
let tuple: [string, number] = ["Alice", 30];

// Union (one of many types)
let status: "draft" | "published" | "archived" = "draft";
status = "pending"; // ERROR!
```

## Type Inference

```typescript
let name = "Alice";  // TypeScript knows this is string
name = 123;          // ERROR!

let age = 25;        // TypeScript knows this is number
age = "30";          // ERROR!
```

## Next Steps

Learn about [Function Types](./functions-types)
