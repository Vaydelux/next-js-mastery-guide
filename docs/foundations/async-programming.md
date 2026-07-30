---
sidebar_position: 3
title: Asynchronous Programming
description: Master async/await, promises, and callbacks
---

import Quiz from '../../src/components/Quiz';

# ⏱️ Asynchronous Programming

Most real-world applications need to wait for things like network requests, file reads, or database queries. JavaScript handles this with **asynchronous programming**.

## Synchronous vs Asynchronous

### Synchronous (Blocking)
```javascript
console.log("Start");
const data = heavyCalculation();  // Waits until complete
console.log("End");
```

This blocks further execution until `heavyCalculation()` completes.

### Asynchronous (Non-blocking)
```javascript
console.log("Start");
fetchDataFromServer();  // Starts, but doesn't wait
console.log("End");     // Runs immediately
```

The function starts, but execution continues. The result comes later.

## Callbacks

Callbacks are functions passed to other functions to execute later:

```javascript
function fetchUserData(userId, callback) {
    // Simulate API call delay
    setTimeout(() => {
        const user = { id: userId, name: "John" };
        callback(user);  // Call the callback with data
    }, 1000);
}

// Use the callback
fetchUserData(1, (user) => {
    console.log("User:", user);
});
```

**Problem**: Callback hell (deeply nested callbacks become messy)

```javascript
// Callback Hell Example
fetchUser(userId, (user) => {
    fetchPosts(user.id, (posts) => {
        fetchComments(posts[0].id, (comments) => {
            console.log(comments);  // So many nested levels!
        });
    });
});
```

## Promises

Promises are cleaner than callbacks. A Promise represents a value that may not be available yet.

```javascript
// Create a promise
const promise = new Promise((resolve, reject) => {
    setTimeout(() => {
        const success = true;
        
        if (success) {
            resolve("Operation successful!");
        } else {
            reject("Operation failed!");
        }
    }, 1000);
});

// Use the promise
promise
    .then(result => {
        console.log(result);  // "Operation successful!"
    })
    .catch(error => {
        console.error(error);  // "Operation failed!"
    });
```

### Promise States

1. **Pending** - Operation hasn't completed yet
2. **Fulfilled** - Operation succeeded (resolve called)
3. **Rejected** - Operation failed (reject called)

### Chaining Promises

```javascript
fetchUser(1)
    .then(user => {
        console.log(user);
        return fetchPosts(user.id);  // Return a new promise
    })
    .then(posts => {
        console.log(posts);
        return fetchComments(posts[0].id);
    })
    .then(comments => {
        console.log(comments);
    })
    .catch(error => {
        console.error("Error:", error);
    });
```

Much cleaner than callback hell!

### Promise Utilities

```javascript
// Promise.all - wait for ALL promises
Promise.all([
    fetchUser(1),
    fetchPosts(1),
    fetchComments(1)
]).then(([user, posts, comments]) => {
    console.log(user, posts, comments);
});

// Promise.race - wait for FIRST promise
Promise.race([
    fetchFromServer1(),
    fetchFromServer2()
]).then(result => {
    console.log("First result:", result);
});
```

## Async/Await (Modern Standard)

Async/await makes async code look synchronous and is much cleaner:

```javascript
// Define an async function
async function getUser(userId) {
    try {
        const user = await fetchUser(userId);
        console.log(user);
        
        const posts = await fetchPosts(user.id);
        console.log(posts);
        
        const comments = await fetchComments(posts[0].id);
        console.log(comments);
        
        return { user, posts, comments };
    } catch (error) {
        console.error("Error:", error);
    }
}

// Call the async function
getUser(1);
```

### Key Points

- `async` keyword makes a function return a Promise
- `await` pauses execution until the Promise resolves
- `try/catch` handles errors
- Looks like synchronous code, but runs asynchronously

## Real-World Example: Fetching Data

### Using Fetch API with Async/Await

```javascript
async function getBlogPosts() {
    try {
        // Fetch data from API
        const response = await fetch("/api/posts");
        
        // Check if response is OK
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // Parse JSON
        const posts = await response.json();
        
        return posts;
    } catch (error) {
        console.error("Failed to fetch posts:", error);
        return [];
    }
}

// Use it
const posts = await getBlogPosts();
console.log(posts);
```

### Fetching with Parameters

```javascript
async function getPost(postId) {
    const response = await fetch(`/api/posts/${postId}`);
    const post = await response.json();
    return post;
}

// GET request with query parameters
async function searchPosts(query) {
    const url = new URL("/api/posts", window.location.origin);
    url.searchParams.append("q", query);
    
    const response = await fetch(url);
    const posts = await response.json();
    return posts;
}

// POST request
async function createPost(title, content) {
    const response = await fetch("/api/posts", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ title, content })
    });
    
    const newPost = await response.json();
    return newPost;
}
```

## Concurrent Operations

```javascript
// Run operations in parallel (faster!)
async function getUserDataFast(userId) {
    // These run at the same time
    const [user, posts, comments] = await Promise.all([
        fetchUser(userId),
        fetchPosts(userId),
        fetchComments(userId)
    ]);
    
    return { user, posts, comments };
}

// vs. Sequential (slower - waits for each)
async function getUserDataSlow(userId) {
    const user = await fetchUser(userId);        // Wait 1s
    const posts = await fetchPosts(userId);      // Wait 1s
    const comments = await fetchComments(userId); // Wait 1s
    // Total: 3 seconds
    
    return { user, posts, comments };
}
```

## Error Handling Best Practices

```javascript
async function robustFetch(url) {
    try {
        const response = await fetch(url);
        
        // Check HTTP status
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        if (error instanceof TypeError) {
            console.error("Network error:", error);
        } else if (error instanceof SyntaxError) {
            console.error("Invalid JSON:", error);
        } else {
            console.error("Error:", error.message);
        }
        
        // Return default value on error
        return null;
    }
}
```

## Quiz: Async Programming

<Quiz
  question="What is the purpose of the 'await' keyword?"
  options={[
    "To pause execution until a Promise resolves",
    "To wait and do nothing",
    "To make a function return faster",
    "To handle errors"
  ]}
  correctAnswer={0}
  explanation="'await' pauses execution of an async function until the Promise settles (resolves or rejects). It can only be used inside an async function."
/>

<Quiz
  question="What does Promise.all() do?"
  options={[
    "Runs promises one after another",
    "Waits for ALL promises to complete and returns all results",
    "Returns only the first completed promise",
    "Cancels all promises"
  ]}
  correctAnswer={1}
  explanation="Promise.all() takes an array of promises and waits for ALL of them to complete. If any promise rejects, Promise.all() rejects immediately."
/>

<Quiz
  question="Why use async/await instead of .then()?"
  options={[
    "It's faster",
    "It looks more like synchronous code and is easier to read",
    "It doesn't require network access",
    ".then() doesn't work anymore"
  ]}
  correctAnswer={1}
  explanation="Async/await syntax looks synchronous, making code easier to read and maintain. Internally, it still uses Promises and .then()."
/>

## Common Patterns

### Retry Logic
```javascript
async function fetchWithRetry(url, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await fetch(url).then(r => r.json());
        } catch (error) {
            if (i === maxRetries - 1) throw error;
            console.log(`Retry ${i + 1}/${maxRetries}`);
        }
    }
}
```

### Timeout
```javascript
async function fetchWithTimeout(url, timeout = 5000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    try {
        const response = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);
        return response.json();
    } catch (error) {
        clearTimeout(timeoutId);
        throw error;
    }
}
```

## Key Takeaways

✅ Callbacks are hard to manage - avoid them  
✅ Promises are better - use them for complex flows  
✅ Async/await is best - use it for new code  
✅ Always use try/catch for error handling  
✅ Use Promise.all() for parallel operations  

## Next Steps

Now learn how [APIs and HTTP](./apis-and-http) work, which is essential for backend communication!
