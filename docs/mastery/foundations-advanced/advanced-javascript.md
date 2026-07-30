---
sidebar_position: 1
title: Advanced JavaScript Mastery
description: Deep dive into JavaScript's advanced concepts and patterns
---

# Advanced JavaScript Mastery

Master JavaScript's most powerful concepts for production code.

## Understanding the Event Loop

JavaScript is single-threaded but handles async operations through the event loop:

```javascript
// Call Stack, Web APIs, Callback Queue, Microtask Queue

console.log('1. Start');

setTimeout(() => {
  console.log('3. setTimeout (Callback Queue)');
}, 0);

Promise.resolve()
  .then(() => {
    console.log('2. Promise (Microtask Queue)');
  });

console.log('4. End');

// Output:
// 1. Start
// 4. End
// 2. Promise (Microtask Queue - higher priority)
// 3. setTimeout (Callback Queue - lower priority)
```

**Key Points:**
- Call Stack executes synchronous code first
- Microtask Queue (Promises, queueMicrotask) executes before Callback Queue
- Callback Queue (setTimeout, setInterval) executes last

## Scope and Closure Mastery

Closures are functions that remember their lexical scope:

```javascript
// Function Scope
function outer() {
  let x = 10;
  
  function inner() {
    console.log(x); // Closure: inner remembers outer's x
  }
  
  return inner;
}

const fn = outer();
fn(); // 10

// Practical Example: Data Privacy
function createCounter() {
  let count = 0; // Private variable
  
  return {
    increment: () => ++count,
    decrement: () => --count,
    getCount: () => count
  };
}

const counter = createCounter();
counter.increment(); // 1
counter.increment(); // 2
console.log(counter.getCount()); // 2
console.log(counter.count); // undefined - private!
```

## this Binding and Context

Understanding `this` is crucial:

```javascript
// 1. Default Binding (window in browser, global in Node)
function greet() {
  console.log(this);
}
greet(); // window or global

// 2. Implicit Binding (obj.method())
const obj = {
  name: 'Alice',
  greet: function() {
    console.log(this.name); // 'Alice'
  }
};
obj.greet();

// 3. Explicit Binding (call, apply, bind)
function introduce(greeting) {
  console.log(greeting + ' ' + this.name);
}
const person = { name: 'Bob' };
introduce.call(person, 'Hello');    // Hello Bob
introduce.apply(person, ['Hi']);    // Hi Bob
const fn = introduce.bind(person);
fn('Hey');                          // Hey Bob

// 4. new Binding
class Person {
  constructor(name) {
    this.name = name; // this refers to new instance
  }
}

// 5. Arrow Functions (lexical this)
const obj2 = {
  name: 'Charlie',
  regular: function() {
    console.log(this.name); // Charlie
  },
  arrow: () => {
    console.log(this.name); // undefined (inherits from parent scope)
  }
};
```

## Prototypes and Inheritance

JavaScript's prototype-based inheritance:

```javascript
// Constructor function
function Animal(name) {
  this.name = name;
}

// Add methods to prototype
Animal.prototype.speak = function() {
  console.log(this.name + ' makes a sound');
};

// Constructor inheritance
function Dog(name, breed) {
  Animal.call(this, name); // Call parent constructor
  this.breed = breed;
}

// Set up prototype chain
Dog.prototype = Object.create(Animal.prototype);
Dog.prototype.constructor = Dog;

Dog.prototype.bark = function() {
  console.log(this.name + ' barks');
};

const dog = new Dog('Buddy', 'Golden');
dog.speak(); // Buddy makes a sound
dog.bark();  // Buddy barks

// Class syntax (syntactic sugar)
class Cat extends Animal {
  constructor(name, color) {
    super(name);
    this.color = color;
  }
  
  meow() {
    console.log(this.name + ' meows');
  }
}

const cat = new Cat('Whiskers', 'Orange');
cat.speak(); // Whiskers makes a sound
cat.meow();  // Whiskers meows
```

## Advanced Async Patterns

Master async operations:

```javascript
// Promise Chain
fetch('/api/users/1')
  .then(res => res.json())
  .then(user => {
    return fetch(`/api/posts?userId=${user.id}`);
  })
  .then(res => res.json())
  .then(posts => {
    console.log(posts);
  })
  .catch(error => {
    console.error('Error:', error);
  });

// Async/Await (cleaner)
async function getUserWithPosts(userId) {
  try {
    const userRes = await fetch(`/api/users/${userId}`);
    const user = await userRes.json();
    
    const postsRes = await fetch(`/api/posts?userId=${user.id}`);
    const posts = await postsRes.json();
    
    return { user, posts };
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
}

// Parallel async operations
async function loadData() {
  try {
    const [users, posts, comments] = await Promise.all([
      fetch('/api/users').then(r => r.json()),
      fetch('/api/posts').then(r => r.json()),
      fetch('/api/comments').then(r => r.json())
    ]);
    
    return { users, posts, comments };
  } catch (error) {
    console.error('Error loading data:', error);
  }
}

// Race (first to complete wins)
const timeout = new Promise((_, reject) =>
  setTimeout(() => reject(new Error('Timeout')), 5000)
);

Promise.race([
  fetch('/api/data'),
  timeout
]).catch(error => {
  console.error('Request timeout or failed:', error);
});

// Sequential with concurrency control
async function processItems(items, concurrency = 3) {
  const results = [];
  for (let i = 0; i < items.length; i += concurrency) {
    const batch = items.slice(i, i + concurrency);
    const batchResults = await Promise.all(
      batch.map(item => processItem(item))
    );
    results.push(...batchResults);
  }
  return results;
}
```

## Generators and Iterators

Control flow with generators:

```javascript
// Generator function (pauseable with yield)
function* countUp(max) {
  for (let i = 1; i <= max; i++) {
    console.log(`Before yield ${i}`);
    yield i;
    console.log(`After yield ${i}`);
  }
}

const gen = countUp(3);
console.log(gen.next()); // { value: 1, done: false }
console.log(gen.next()); // { value: 2, done: false }
console.log(gen.next()); // { value: 3, done: false }
console.log(gen.next()); // { value: undefined, done: true }

// Using in for...of loop
for (const num of countUp(3)) {
  console.log(num); // 1, 2, 3
}

// Practical: Infinite sequence
function* fibonacci() {
  let a = 0, b = 1;
  while (true) {
    yield a;
    [a, b] = [b, a + b];
  }
}

const fib = fibonacci();
console.log(fib.next().value); // 0
console.log(fib.next().value); // 1
console.log(fib.next().value); // 1
console.log(fib.next().value); // 2
```

## Destructuring and Spread Operator

Modern JavaScript patterns:

```javascript
// Object destructuring
const user = { name: 'Alice', age: 30, email: 'alice@example.com' };
const { name, age } = user;
const { name: userName, age: userAge } = user; // Rename
const { name, ...rest } = user; // Rest operator

// Array destructuring
const [first, second, ...rest] = [1, 2, 3, 4, 5];

// Function parameters
function displayUser({ name, age }) {
  console.log(`${name} is ${age} years old`);
}
displayUser(user);

// Spread operator
const arr1 = [1, 2, 3];
const arr2 = [...arr1, 4, 5]; // [1, 2, 3, 4, 5]

const obj1 = { a: 1, b: 2 };
const obj2 = { ...obj1, c: 3 }; // { a: 1, b: 2, c: 3 }

// Merging arrays
const merged = [...[1, 2], ...[3, 4]]; // [1, 2, 3, 4]
```

## Memory and Performance

Avoid common performance pitfalls:

```javascript
// 1. Memory Leaks - Event Listener
class Component {
  constructor() {
    this.handleClick = this.handleClick.bind(this);
  }
  
  mount() {
    window.addEventListener('click', this.handleClick);
  }
  
  unmount() {
    // MUST remove listener to prevent leak
    window.removeEventListener('click', this.handleClick);
  }
  
  handleClick() {
    console.log('Clicked');
  }
}

// 2. Closure Memory
function createLargeArray() {
  const largeArray = new Array(1000000);
  
  return function() {
    return largeArray[0]; // Captures entire array in closure!
  };
}

// Better - only capture what's needed
function createSmallClosure() {
  const largeArray = new Array(1000000);
  const firstElement = largeArray[0];
  
  return function() {
    return firstElement; // Only captures the value
  };
}

// 3. Object Pooling - Reuse objects instead of creating new ones
class ObjectPool {
  constructor(factory, resetFn, size = 10) {
    this.factory = factory;
    this.resetFn = resetFn;
    this.pool = [];
    
    for (let i = 0; i < size; i++) {
      this.pool.push(factory());
    }
  }
  
  acquire() {
    return this.pool.length > 0 ? this.pool.pop() : this.factory();
  }
  
  release(obj) {
    this.resetFn(obj);
    this.pool.push(obj);
  }
}

// Use:
const vec2Pool = new ObjectPool(
  () => ({ x: 0, y: 0 }),
  (v) => { v.x = 0; v.y = 0; }
);

const vec = vec2Pool.acquire();
vec.x = 10;
vec.y = 20;
// ... use vec ...
vec2Pool.release(vec);
```

## Key Takeaways

✅ Event loop drives JavaScript async behavior  
✅ Closures enable data privacy and encapsulation  
✅ this binding has 5 rules  
✅ Prototype inheritance enables object hierarchies  
✅ Async/await simplifies promise-based code  
✅ Generators provide pauseable functions  
✅ Watch for memory leaks with event listeners  

