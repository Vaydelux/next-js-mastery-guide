---
sidebar_position: 2
title: JavaScript Essentials
description: Learn core JavaScript concepts for web development
---

import Quiz from '../../src/components/Quiz';

# ⚡ JavaScript Essentials

JavaScript is the programming language of the web. It adds **interactivity** to websites by running in the browser.

## Why JavaScript?

- Makes websites **interactive** (buttons, animations, forms)
- Runs in **every browser** without additional setup
- Essential for **full-stack development** with Node.js
- Powers modern frameworks like React and Next.js

## Variables & Data Types

### Variables

Variables store data values. Use `const` by default, `let` when reassignment needed:

```javascript
// Const - cannot be reassigned (preferred)
const name = "Alice";
const age = 25;

// Let - can be reassigned
let score = 0;
score = 100;  // OK

// Avoid var (old syntax)
var count = 10;  // Don't use this
```

### Data Types

```javascript
// String - text
const message = "Hello, world!";
const greeting = 'Hi there';

// Number - integers and decimals
const age = 25;
const price = 19.99;

// Boolean - true or false
const isStudent = true;
const hasValidLicense = false;

// Array - ordered list
const colors = ["red", "green", "blue"];
const numbers = [1, 2, 3, 4, 5];
const mixed = [1, "hello", true];

// Object - key-value pairs
const user = {
    name: "John",
    age: 30,
    email: "john@example.com",
    isActive: true
};

// Null and Undefined
const empty = null;           // Intentionally empty
let notDefined;               // undefined (no value assigned)

// Typeof - check type
typeof "hello"    // "string"
typeof 42         // "number"
typeof true       // "boolean"
typeof []         // "object" (arrays are objects)
```

## Working with Strings

```javascript
const text = "JavaScript";

// Access characters
text[0]           // "J"
text.length       // 10

// String methods
text.toLowerCase()     // "javascript"
text.toUpperCase()     // "JAVASCRIPT"
text.includes("Script") // true
text.split("S")        // ["Java", "cript"]
text.replace("Java", "Type")  // "TypeScript"
text.slice(0, 4)       // "Java"

// String interpolation (template literals)
const name = "Alice";
const age = 25;
const message = `My name is ${name} and I'm ${age} years old`;
```

## Working with Arrays

```javascript
const fruits = ["apple", "banana", "cherry"];

// Access elements
fruits[0]          // "apple"
fruits.length      // 3
fruits[fruits.length - 1]  // "cherry" (last item)

// Add/Remove elements
fruits.push("date")           // Add to end: ["apple", "banana", "cherry", "date"]
fruits.pop()                  // Remove from end: ["apple", "banana", "cherry"]
fruits.unshift("avocado")     // Add to start
fruits.shift()                // Remove from start

// Find and filter
fruits.includes("banana")     // true
fruits.indexOf("cherry")      // 2

// Transform arrays
fruits.map(item => item.toUpperCase())           // ["APPLE", "BANANA", "CHERRY"]
fruits.filter(item => item.length > 5)           // ["banana", "cherry"]
fruits.find(item => item === "banana")           // "banana"

// Combine all to string
fruits.join(", ")             // "apple, banana, cherry"
```

## Working with Objects

```javascript
const user = {
    name: "Alice",
    age: 25,
    email: "alice@example.com",
    address: {
        street: "123 Main St",
        city: "Springfield"
    }
};

// Access properties
user.name                // "Alice"
user["email"]            // "alice@example.com"
user.address.city        // "Springfield"

// Add/modify properties
user.phone = "555-1234";
user.age = 26;

// Delete property
delete user.phone;

// Check if property exists
"email" in user          // true
user.hasOwnProperty("name")  // true

// Get all keys and values
Object.keys(user)        // ["name", "age", "email", "address"]
Object.values(user)      // ["Alice", 25, "alice@example.com", {...}]

// Spread operator (copy object)
const newUser = { ...user, age: 30 };  // Copy with age updated
```

## Conditional Logic

```javascript
// If/Else
const age = 18;

if (age >= 18) {
    console.log("You are an adult");
} else if (age >= 13) {
    console.log("You are a teenager");
} else {
    console.log("You are a child");
}

// Ternary operator (shorthand)
const status = age >= 18 ? "adult" : "minor";

// Switch statement
const day = "Monday";

switch (day) {
    case "Monday":
        console.log("Start of week");
        break;
    case "Friday":
        console.log("Almost weekend");
        break;
    default:
        console.log("Middle of week");
}

// Logical operators
const canVote = age >= 18 && hasIdCard;
const canDrive = age >= 16 || hasPermit;
const isNotStudent = !isStudent;
```

## Loops

```javascript
// For loop
for (let i = 0; i < 5; i++) {
    console.log(i);  // 0, 1, 2, 3, 4
}

// While loop
let count = 0;
while (count < 5) {
    console.log(count);
    count++;
}

// For...of loop (iterate array values)
const fruits = ["apple", "banana", "cherry"];
for (const fruit of fruits) {
    console.log(fruit);
}

// For...in loop (iterate object keys)
const user = { name: "Alice", age: 25 };
for (const key in user) {
    console.log(key, user[key]);
}

// Array methods
fruits.forEach((fruit, index) => {
    console.log(index, fruit);
});
```

## Functions

```javascript
// Function declaration
function greet(name) {
    return `Hello, ${name}!`;
}

greet("Alice");  // "Hello, Alice!"

// Function with default parameter
function add(a, b = 0) {
    return a + b;
}

add(5)        // 5
add(5, 3)     // 8

// Arrow function (modern syntax)
const multiply = (a, b) => {
    return a * b;
};

const double = (x) => x * 2;
const square = x => x * x;  // Single parameter, omit parentheses

// Callback function
function processNumber(num, callback) {
    const result = callback(num);
    console.log(result);
}

processNumber(5, double);  // 10

// Returning functions
function createMultiplier(factor) {
    return function(number) {
        return number * factor;
    };
}

const double = createMultiplier(2);
double(5);  // 10
```

## DOM Manipulation

Interact with HTML elements from JavaScript:

```javascript
// Select elements
const element = document.getElementById("my-id");
const elements = document.getElementsByClassName("my-class");
const query = document.querySelector(".my-class");  // First match
const queries = document.querySelectorAll(".my-class");  // All matches

// Modify content
element.textContent = "New text";  // Text only
element.innerHTML = "<strong>Bold text</strong>";  // HTML included

// Modify attributes and styles
element.setAttribute("class", "new-class");
element.style.color = "blue";
element.style.fontSize = "20px";

// Add/Remove classes
element.classList.add("active");
element.classList.remove("inactive");
element.classList.toggle("hidden");

// Event listeners
element.addEventListener("click", function() {
    console.log("Element clicked!");
});

// Or with arrow function
element.addEventListener("click", () => {
    console.log("Element clicked!");
});

// Common events: click, input, submit, mouseover, mouseout, keydown, keyup
```

## Promises & Async/Await

```javascript
// Promise
const fetchData = new Promise((resolve, reject) => {
    setTimeout(() => {
        resolve("Data loaded");
    }, 1000);
});

fetchData.then(data => {
    console.log(data);
}).catch(error => {
    console.error(error);
});

// Async/Await (modern, cleaner)
async function getData() {
    try {
        const response = await fetch("/api/data");
        const data = await response.json();
        console.log(data);
        return data;
    } catch (error) {
        console.error("Error:", error);
    }
}

getData();
```

## Common Mistakes to Avoid

```javascript
// ❌ Using var (old syntax)
var x = 10;

// ✅ Use const or let
const x = 10;

// ❌ Comparing with == (loose equality)
5 == "5"  // true (bad!)

// ✅ Use === (strict equality)
5 === "5"  // false (correct)

// ❌ Not handling async properly
const data = fetch("/api/data");  // data is a Promise, not the actual data

// ✅ Use await or .then()
const data = await fetch("/api/data");
```

## Quiz: JavaScript Essentials

<Quiz
  question="What is the difference between 'const' and 'let'?"
  options={[
    "const is old syntax, let is new",
    "const cannot be reassigned, let can be",
    "let is for numbers, const is for strings",
    "They are exactly the same"
  ]}
  correctAnswer={1}
  explanation="const creates a constant variable that cannot be reassigned. let creates a variable that can be reassigned. Use const by default unless you need to reassign."
/>

<Quiz
  question="What does array.map() do?"
  options={[
    "Finds the location of an element",
    "Transforms each element using a function and returns a new array",
    "Removes elements from the array",
    "Sorts the array"
  ]}
  correctAnswer={1}
  explanation="map() transforms each element in an array using a function and returns a NEW array with the transformed elements. The original array is not changed."
/>

<Quiz
  question="How do you select an HTML element by class name in JavaScript?"
  options={[
    "document.getElementById('my-class')",
    "document.getElementByClass('my-class')",
    "document.querySelector('.my-class')",
    "document.selectClass('my-class')"
  ]}
  correctAnswer={2}
  explanation="Use document.querySelector('.my-class') to select the first element with a class. Use querySelectorAll() to select all matching elements. Remember the dot (.) for class selectors!"
/>

## Advanced Array Methods

Array methods are powerful tools for data manipulation:

```javascript
const numbers = [1, 2, 3, 4, 5];
const users = [
    { id: 1, name: "Alice", age: 25 },
    { id: 2, name: "Bob", age: 30 },
    { id: 3, name: "Charlie", age: 25 }
];

// map() - transform each element
const doubled = numbers.map(n => n * 2);  // [2, 4, 6, 8, 10]
const names = users.map(u => u.name);     // ["Alice", "Bob", "Charlie"]

// filter() - keep only matching elements
const evens = numbers.filter(n => n % 2 === 0);  // [2, 4]
const adults = users.filter(u => u.age >= 30);   // [Bob]

// find() - get first match
const firstAdult = users.find(u => u.age >= 30);  // { id: 2, name: "Bob", age: 30 }
const number5 = numbers.find(n => n === 5);       // 5

// findIndex() - get index of match
const indexOfAdult = users.findIndex(u => u.age >= 30);  // 1
const index5 = numbers.findIndex(n => n === 5);          // 4

// reduce() - combine to single value
const sum = numbers.reduce((total, n) => total + n, 0);  // 15
const productNames = users.reduce((acc, u) => acc + u.name + ", ", "");

// some() - check if any match
const hasEven = numbers.some(n => n % 2 === 0);  // true
const anyAdults = users.some(u => u.age >= 60);  // false

// every() - check if all match
const allPositive = numbers.every(n => n > 0);  // true
const allAdults = users.every(u => u.age >= 18); // true

// sort() - reorder array
const sorted = numbers.sort((a, b) => a - b);   // [1, 2, 3, 4, 5]
const sortedByAge = users.sort((a, b) => b.age - a.age);  // Oldest first

// reverse() - flip order
const reversed = numbers.reverse();  // [5, 4, 3, 2, 1]

// flat() - flatten nested arrays
const nested = [[1, 2], [3, 4], [5]];
const flattened = nested.flat();     // [1, 2, 3, 4, 5]

// flatMap() - map then flatten
const duplicated = numbers.flatMap(n => [n, n]);  // [1, 1, 2, 2, 3, 3, 4, 4, 5, 5]
```

## Object Methods & Destructuring

```javascript
const user = {
    id: 1,
    name: "Alice",
    email: "alice@example.com",
    phone: "555-1234"
};

// Destructuring - extract properties
const { name, email } = user;
console.log(name);   // "Alice"

// Destructuring with rename
const { name: userName, email: userEmail } = user;

// Destructuring with defaults
const { phone = "N/A", address = "Unknown" } = user;

// Object.keys() - get all keys
Object.keys(user);   // ["id", "name", "email", "phone"]

// Object.values() - get all values
Object.values(user); // [1, "Alice", "alice@example.com", "555-1234"]

// Object.entries() - get key-value pairs
Object.entries(user);  // [["id", 1], ["name", "Alice"], ...]

// Object.assign() - merge objects
const newData = { role: "admin", active: true };
const updatedUser = Object.assign({}, user, newData);

// Spread operator - same as Object.assign()
const updatedUser2 = { ...user, role: "admin" };

// Object.freeze() - prevent modifications
const frozenUser = Object.freeze(user);
// frozenUser.name = "Bob"; // Error!

// Check property existence
"name" in user;               // true
user.hasOwnProperty("name");  // true
```

## Error Handling

```javascript
// Try-catch-finally
try {
    const result = riskyOperation();
    console.log(result);
} catch (error) {
    console.error("Error occurred:", error.message);
} finally {
    console.log("Cleanup code runs regardless");
}

// Throw custom errors
function validateEmail(email) {
    if (!email.includes("@")) {
        throw new Error("Invalid email format");
    }
    return true;
}

try {
    validateEmail("invalid");
} catch (error) {
    console.error(error.message);  // "Invalid email format"
}

// Different error types
try {
    // TypeError
    null.toUpperCase();  // Cannot read property 'toUpperCase' of null
} catch (error) {
    if (error instanceof TypeError) {
        console.log("Type error caught");
    }
}

// Custom error class
class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = "ValidationError";
    }
}

throw new ValidationError("Invalid input");
```

## Closures & Scope

```javascript
// Global scope
const globalVar = "global";

function outer() {
    // Function scope
    const outerVar = "outer";
    
    function inner() {
        // Inner function scope
        const innerVar = "inner";
        console.log(globalVar, outerVar, innerVar);  // All accessible
    }
    
    inner();
    // console.log(innerVar);  // Error! Not accessible
}

// Closure - inner function remembers outer variables
function createCounter() {
    let count = 0;
    
    return function() {
        count++;
        return count;
    };
}

const counter = createCounter();
counter();  // 1
counter();  // 2
counter();  // 3

// Practical closure example
function createMultiplier(factor) {
    return function(number) {
        return number * factor;
    };
}

const double = createMultiplier(2);
const triple = createMultiplier(3);

double(5);  // 10
triple(5);  // 15
```

## Classes & OOP

```javascript
// Class definition
class User {
    constructor(name, email, age) {
        this.name = name;
        this.email = email;
        this.age = age;
    }
    
    // Method
    greet() {
        return `Hello, I'm ${this.name}`;
    }
    
    // Getter
    get isAdult() {
        return this.age >= 18;
    }
    
    // Setter
    set age(value) {
        if (value < 0) throw new Error("Age cannot be negative");
        this._age = value;
    }
    
    get age() {
        return this._age;
    }
    
    // Static method
    static compareAge(user1, user2) {
        return user1.age - user2.age;
    }
}

const alice = new User("Alice", "alice@example.com", 25);
alice.greet();      // "Hello, I'm Alice"
alice.isAdult;      // true

// Inheritance
class Admin extends User {
    constructor(name, email, age, permissions) {
        super(name, email, age);  // Call parent constructor
        this.permissions = permissions;
    }
    
    hasPermission(permission) {
        return this.permissions.includes(permission);
    }
}

const admin = new Admin("Bob", "bob@example.com", 30, ["delete", "edit"]);
admin.greet();              // "Hello, I'm Bob" (inherited)
admin.hasPermission("edit"); // true
```

## Regular Expressions (Regex)

```javascript
// Create regex
const pattern1 = /hello/;
const pattern2 = new RegExp("hello");

// Test if matches
const text = "hello world";
pattern1.test(text);  // true

// Find matches
text.match(/o/g);     // ["o", "o"] (global flag)

// Replace
text.replace(/hello/, "hi");        // "hi world"
text.replace(/o/g, "0");            // "hell0 w0rld"

// Email validation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
emailRegex.test("alice@example.com");  // true
emailRegex.test("invalid-email");      // false

// Phone number
const phoneRegex = /^\d{3}-\d{3}-\d{4}$/;
phoneRegex.test("555-123-4567");  // true

// Common flags
// g - global (find all matches)
// i - case insensitive
// m - multiline
const pattern = /hello/gi;  // Global and case-insensitive
```

## Event Handling Advanced

```javascript
// Event object
document.getElementById("button").addEventListener("click", function(event) {
    console.log(event.type);        // "click"
    console.log(event.target);      // The clicked element
    console.log(event.timeStamp);   // When it happened
});

// Prevent default behavior
document.getElementById("form").addEventListener("submit", function(event) {
    event.preventDefault();  // Stop form submission
    // Handle submission with AJAX instead
});

// Event delegation
document.getElementById("list").addEventListener("click", function(event) {
    if (event.target.tagName === "LI") {
        console.log("Clicked:", event.target.textContent);
    }
});

// Custom events
const customEvent = new CustomEvent("myEvent", {
    detail: { message: "Hello!" }
});

document.addEventListener("myEvent", function(event) {
    console.log(event.detail.message);  // "Hello!"
});

document.dispatchEvent(customEvent);
```

## Fetch API & HTTP

```javascript
// GET request
fetch("/api/posts")
    .then(response => response.json())
    .then(data => console.log(data))
    .catch(error => console.error(error));

// POST request
fetch("/api/posts", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
    },
    body: JSON.stringify({
        title: "New Post",
        content: "Post content"
    })
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error(error));

// PUT request
fetch("/api/posts/1", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Updated Title" })
})
.then(response => response.json())
.then(data => console.log(data));

// DELETE request
fetch("/api/posts/1", {
    method: "DELETE"
})
.then(response => response.json())
.then(data => console.log(data));

// With async/await
async function getPosts() {
    try {
        const response = await fetch("/api/posts");
        const posts = await response.json();
        return posts;
    } catch (error) {
        console.error("Failed to fetch posts:", error);
    }
}
```

## Common Patterns & Best Practices

### Avoid Global Variables
```javascript
// Bad - pollutes global scope
window.user = "Alice";
function getName() {
    return window.user;
}

// Good - use modules or functions
function createUserManager() {
    let user;
    return {
        setUser: (name) => { user = name; },
        getUser: () => user
    };
}
```

### Immutability
```javascript
// Bad - modifying original array
const items = [1, 2, 3];
items.push(4);

// Good - create new array
const items = [1, 2, 3];
const newItems = [...items, 4];

// Bad - modifying original object
const user = { name: "Alice" };
user.age = 25;

// Good - create new object
const user = { name: "Alice" };
const updatedUser = { ...user, age: 25 };
```

### Performance Tips
```javascript
// Bad - repeated DOM queries
for (let i = 0; i < 1000; i++) {
    document.getElementById("list").innerHTML += "<li>Item</li>";
}

// Good - batch DOM updates
const list = document.getElementById("list");
const items = [];
for (let i = 0; i < 1000; i++) {
    items.push("<li>Item</li>");
}
list.innerHTML = items.join("");

// Better - use DocumentFragment
const fragment = document.createDocumentFragment();
for (let i = 0; i < 1000; i++) {
    const li = document.createElement("li");
    li.textContent = "Item";
    fragment.appendChild(li);
}
list.appendChild(fragment);
```

## Practice Challenges

1. Create a function that calculates factorial recursively
2. Build a simple todo app with add, delete, and filter operations
3. Create a debounce function that delays function execution
4. Implement a memoization function to cache results
5. Build an event emitter class

## Key Takeaways

✅ Use const by default, let when reassignment needed  
✅ Master array methods for data manipulation  
✅ Understand closures and scope  
✅ Handle errors with try-catch  
✅ Use async/await for cleaner asynchronous code  
✅ DOM manipulation connects JavaScript to HTML  
✅ Fetch API communicates with servers  
✅ Classes provide structure for object-oriented code  

## Next Steps

Master [Async Programming](./async-programming) to understand callbacks, promises, and async/await in depth!
