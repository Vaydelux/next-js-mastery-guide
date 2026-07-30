---
sidebar_position: 4
title: APIs & HTTP Fundamentals
description: Understand REST APIs and HTTP communication
---

import Quiz from '../../src/components/Quiz';

# 🌐 APIs & HTTP Fundamentals

APIs (Application Programming Interfaces) allow applications to communicate with each other. Most modern apps talk to servers through **HTTP APIs**.

## What is HTTP?

HTTP (HyperText Transfer Protocol) is the protocol used to transfer data on the web. Every request and response follows specific rules.

### HTTP Methods

```
GET    - Retrieve data (safe, doesn't change data)
POST   - Create new data
PUT    - Replace entire resource
PATCH  - Update part of resource
DELETE - Remove data
```

### HTTP Status Codes

```
2xx - Success
  200 OK - Request succeeded
  201 Created - Resource created
  
3xx - Redirection
  301 Moved Permanently
  304 Not Modified
  
4xx - Client Error
  400 Bad Request
  401 Unauthorized (not authenticated)
  403 Forbidden (no permission)
  404 Not Found
  409 Conflict
  
5xx - Server Error
  500 Internal Server Error
  502 Bad Gateway
  503 Service Unavailable
```

## What is a REST API?

REST (Representational State Transfer) is an architectural style for APIs. It uses standard HTTP methods to perform operations on **resources** (data).

### REST Principles

```
1. Resources - Identified by URLs
   /api/posts          - Collection of posts
   /api/posts/1        - Specific post
   /api/posts/1/comments - Sub-resource

2. Methods - Determine the action
   GET /api/posts      - Get all posts
   POST /api/posts     - Create post
   GET /api/posts/1    - Get post #1
   PUT /api/posts/1    - Replace post #1
   DELETE /api/posts/1 - Delete post #1

3. Status Codes - Indicate result
   GET /api/posts → 200 (success)
   POST /api/invalid → 400 (bad request)
   GET /api/posts/999 → 404 (not found)
```

## Making Requests

### GET Request (Retrieve Data)

```javascript
// Simple GET
async function getPosts() {
    const response = await fetch("/api/posts");
    const posts = await response.json();
    return posts;
}

// GET with query parameters
async function searchPosts(query) {
    const url = new URL("/api/posts", window.location.origin);
    url.searchParams.append("q", query);
    url.searchParams.append("limit", "10");
    
    const response = await fetch(url);
    const posts = await response.json();
    return posts;
}

// Equivalent: /api/posts?q=tutorial&limit=10
```

### POST Request (Create Data)

```javascript
async function createPost(data) {
    const response = await fetch("/api/posts", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            title: data.title,
            content: data.content,
            author: data.author
        })
    });
    
    const newPost = await response.json();
    return newPost;
}

// Usage
const post = await createPost({
    title: "My First Post",
    content: "This is great content!",
    author: "Alice"
});
```

### PUT Request (Update/Replace)

```javascript
async function updatePost(postId, data) {
    const response = await fetch(`/api/posts/${postId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });
    
    return await response.json();
}
```

### DELETE Request (Remove Data)

```javascript
async function deletePost(postId) {
    const response = await fetch(`/api/posts/${postId}`, {
        method: "DELETE"
    });
    
    if (response.ok) {
        console.log("Post deleted");
    }
    return response.ok;
}
```

## Request Headers

Headers provide metadata about the request:

```javascript
const response = await fetch("/api/posts", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",      // Format of body
        "Authorization": "Bearer YOUR_TOKEN",    // Authentication
        "Accept": "application/json",            // Desired response format
        "User-Agent": "MyApp/1.0"               // Client identifier
    },
    body: JSON.stringify({ title: "New Post" })
});
```

### Common Headers

| Header | Purpose |
|--------|---------|
| `Content-Type` | Format of request body (application/json) |
| `Authorization` | Authentication token |
| `Accept` | Desired response format |
| `User-Agent` | Client application info |
| `Cache-Control` | Caching instructions |

## Response Structure

```javascript
async function handleResponse() {
    const response = await fetch("/api/posts");
    
    // Response metadata
    console.log(response.status);       // 200, 404, etc
    console.log(response.statusText);   // "OK", "Not Found"
    console.log(response.ok);           // true if 200-299
    console.log(response.headers);      // Response headers
    
    // Response body
    const data = await response.json(); // Parse JSON
    // OR
    const text = await response.text(); // Get as text
    // OR
    const blob = await response.blob(); // Get as binary
}
```

## Error Handling

```javascript
async function fetchDataSafely(url) {
    try {
        const response = await fetch(url);
        
        // Check for HTTP errors
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        // Check for valid JSON
        const data = await response.json();
        return data;
    } catch (error) {
        if (error instanceof TypeError) {
            console.error("Network error (no internet?):", error);
        } else {
            console.error("Error:", error.message);
        }
        return null;
    }
}
```

## Real-World Example: Blog API

```javascript
// Get all posts
async function getAllPosts() {
    const response = await fetch("/api/posts");
    return await response.json();
}

// Get single post
async function getPost(postId) {
    const response = await fetch(`/api/posts/${postId}`);
    if (!response.ok) throw new Error("Post not found");
    return await response.json();
}

// Create post
async function createPost(title, content, authorId) {
    const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, authorId })
    });
    return await response.json();
}

// Update post
async function updatePost(postId, updates) {
    const response = await fetch(`/api/posts/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
    });
    return await response.json();
}

// Delete post
async function deletePost(postId) {
    const response = await fetch(`/api/posts/${postId}`, {
        method: "DELETE"
    });
    return response.ok;
}

// Add comment to post
async function addComment(postId, content, authorId) {
    const response = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, authorId })
    });
    return await response.json();
}
```

## JSON (JavaScript Object Notation)

APIs typically use JSON for data format:

```javascript
// Valid JSON
{
    "id": 1,
    "title": "Learn APIs",
    "content": "APIs are great!",
    "author": "Alice",
    "tags": ["tutorial", "api", "rest"],
    "published": true,
    "date": "2024-01-15"
}

// In JavaScript
const post = {
    id: 1,
    title: "Learn APIs",
    content: "APIs are great!",
    author: "Alice",
    tags: ["tutorial", "api", "rest"],
    published: true,
    date: "2024-01-15"
};

// Convert to JSON string
const jsonString = JSON.stringify(post);

// Parse JSON string back to object
const parsed = JSON.parse(jsonString);
```

## Quiz: APIs & HTTP

<Quiz
  question="What HTTP method is used to CREATE new data?"
  options={[
    "GET",
    "POST",
    "PUT",
    "DELETE"
  ]}
  correctAnswer={1}
  explanation="POST is used to create new resources. PUT is used to replace entire resources, and PATCH is used to update parts of a resource."
/>

<Quiz
  question="What does HTTP status code 404 mean?"
  options={[
    "Unauthorized - missing authentication",
    "Bad Request - invalid data",
    "Not Found - resource doesn't exist",
    "Server Error - something broke"
  ]}
  correctAnswer={2}
  explanation="404 means the requested resource doesn't exist. Common examples: wrong URL, deleted post, invalid ID."
/>

<Quiz
  question="How do you send JSON data in a POST request?"
  options={[
    "In the URL as parameters",
    "In the request body with proper Content-Type header",
    "In response headers",
    "JSON cannot be sent in POST"
  ]}
  correctAnswer={1}
  explanation="Set the 'Content-Type: application/json' header and put the JSON data in the request body using JSON.stringify()."
/>

## Key Takeaways

✅ HTTP uses methods (GET, POST, PUT, DELETE) for actions  
✅ Status codes indicate success or failure  
✅ REST APIs use URLs to identify resources  
✅ JSON is the standard data format  
✅ Always handle errors in API calls  

## Next Steps

Now that you understand APIs, let's learn about [Node.js](../nodejs/what-is-nodejs) which lets us build the **server** side of these APIs!
