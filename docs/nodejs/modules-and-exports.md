---
sidebar_position: 4
title: Modules & Exports
---

# Modules & Exports

## What is a Module?

A module is a JavaScript file that exports code for other files to use.

## Export

```javascript
// lib/math.js
export function add(a, b) {
  return a + b;
}

export const PI = 3.14159;

export default function multiply(a, b) {
  return a * b;
}
```

## Import

```javascript
// app.js
import multiply, { add, PI } from './lib/math.js';

console.log(add(2, 3));      // 5
console.log(multiply(4, 5)); // 20
console.log(PI);              // 3.14159
```

## CommonJS (Node.js)

```javascript
// lib/math.js
module.exports = {
  add: (a, b) => a + b,
  subtract: (a, b) => a - b
};

// app.js
const math = require('./lib/math');
console.log(math.add(5, 3)); // 8
```

## ES Modules (Modern)

```javascript
// lib/math.js
export const add = (a, b) => a + b;
export const subtract = (a, b) => a - b;

// app.js
import { add, subtract } from './lib/math.js';
console.log(add(5, 3)); // 8
```

## Next Steps

Learn [Working with Files](./working-with-files)
