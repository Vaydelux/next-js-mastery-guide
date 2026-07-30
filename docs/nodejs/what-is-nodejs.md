---
sidebar_position: 1
title: What is Node.js?
---

# 🟢 What is Node.js?

Node.js is JavaScript running on the **server** (not just in the browser). It allows you to build full-stack applications with JavaScript.

## Key Concepts

### Before Node.js
- JavaScript only ran in **browsers**
- Web servers required separate languages (Python, PHP, Java)
- You needed different languages for frontend and backend

### After Node.js
- JavaScript runs **everywhere** (browser AND server)
- Build complete applications with **one language**
- Same syntax and tools across the stack

## Why Node.js?

✅ **JavaScript everywhere** - Same language front and backend  
✅ **Non-blocking I/O** - Handle many operations concurrently  
✅ **Fast development** - Large ecosystem (npm packages)  
✅ **Scalable** - Great for I/O heavy applications  
✅ **Great tooling** - npm, pnpm, and many frameworks  

## Node.js vs Browser JavaScript

| Aspect | Browser | Node.js |
|--------|---------|---------|
| **Where** | User's browser | Server |
| **Access** | Limited (security) | Full file system access |
| **DOM** | Yes (manipulate HTML) | No (no UI to manipulate) |
| **modules** | import/require | CommonJS or ES modules |
| **Use** | Interactive UI | APIs, servers, scripts |

## Real-World Use Cases

- **Next.js servers** - Render React on the server
- **REST APIs** - Handle HTTP requests and responses
- **Real-time apps** - WebSocket servers for live updates
- **CLI tools** - Command-line applications
- **Build tools** - Webpack, Vite, Turbo
- **Databases** - Query and manipulate data

## Getting Started

Node.js is installed as a single package. Once installed:

```bash
# Check version
node --version

# Run a JavaScript file
node script.js

# Start interactive shell
node
```

## Next Steps

Learn [Setting Up Node.js](./setting-up-nodejs) to get started!
