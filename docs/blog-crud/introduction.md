---
sidebar_position: 1
title: Blog CRUD Masterclass
description: Build a complete blog application with Next.js and PostgreSQL
---

# 📝 Blog CRUD Masterclass

Welcome to the **heart** of this documentation! Here, you'll build a **complete, production-ready blog application** with Next.js and PostgreSQL.

## What You'll Build

A fully functional blog system with:

✅ **User Authentication** - Create accounts and log in  
✅ **Create Posts** - Write and publish blog posts  
✅ **Read Posts** - View all posts and individual post details  
✅ **Update Posts** - Edit existing posts  
✅ **Delete Posts** - Remove posts  
✅ **Comments** - Users can comment on posts  
✅ **Validation** - Prevent invalid data  
✅ **Error Handling** - Graceful error messages  
✅ **Security** - Protect user data  

## Tech Stack

```
Frontend:   Next.js 16 (React) + TypeScript
Backend:    Node.js with Next.js API Routes
Database:   PostgreSQL
ORM/Query:  Raw SQL with pg package
Auth:       JWT-based sessions
Styling:    Tailwind CSS
Validation: Custom validation functions
```

## Application Architecture

```
┌─────────────────────────────────────────────────┐
│              User's Browser                     │
│  ┌────────────────────────────────────────────┐ │
│  │   React Components (Next.js Pages)         │ │
│  │   - /page.tsx (Home)                       │ │
│  │   - /posts/[id]/page.tsx (Post Detail)     │ │
│  │   - /create/page.tsx (Create Post)         │ │
│  └────────────────────────────────────────────┘ │
└────────────────┬────────────────────────────────┘
                 │ HTTP Requests (Fetch API)
                 │
┌────────────────▼────────────────────────────────┐
│         Next.js Server                          │
│  ┌────────────────────────────────────────────┐ │
│  │   API Routes (/api/*)                      │ │
│  │   - POST /api/posts (Create)               │ │
│  │   - GET /api/posts (Read All)              │ │
│  │   - GET /api/posts/[id] (Read One)         │ │
│  │   - PUT /api/posts/[id] (Update)           │ │
│  │   - DELETE /api/posts/[id] (Delete)        │ │
│  └────────────────────────────────────────────┘ │
└────────────────┬────────────────────────────────┘
                 │ SQL Queries
                 │
┌────────────────▼────────────────────────────────┐
│         PostgreSQL Database                     │
│  ┌────────────────────────────────────────────┐ │
│  │   Tables                                   │ │
│  │   - users (id, email, password)            │ │
│  │   - posts (id, title, content, user_id)    │ │
│  │   - comments (id, content, user_id, ...)   │ │
│  └────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

## Learning Path

```
1. Project Setup           ← Configure Next.js and database
2. Database Design        ← Plan tables and relationships
3. Folder Structure       ← Organize your code
4. Read Operation         ← GET posts and display them
5. Create Operation       ← POST new posts
6. Update Operation       ← PUT to modify posts
7. Delete Operation       ← DELETE posts
8. Error Handling         ← Handle edge cases
9. Validation             ← Prevent bad data
10. Security & Best Practices ← Production-ready code
```

## Prerequisites for This Section

You should understand:
- ✅ JavaScript basics (variables, functions, loops)
- ✅ Async/await and Promises
- ✅ HTTP methods and APIs
- ✅ Basic SQL and database concepts
- ✅ React components and hooks
- ✅ Next.js basics and file-based routing

**Don't have this foundation?** Review the earlier sections first!

## Key Principles You'll Learn

### 1. Separation of Concerns
```
UI Layer    → Handles what users see
API Layer   → Processes requests
DB Layer    → Stores and retrieves data
```

### 2. CRUD Operations
Each operation has a clear purpose and follows REST principles:

```
CREATE → POST /api/posts
READ   → GET /api/posts or /api/posts/[id]
UPDATE → PUT /api/posts/[id]
DELETE → DELETE /api/posts/[id]
```

### 3. Validation
Always validate data before storing:
```
User Input → Validate → Process → Store
```

### 4. Error Handling
Never crash silently:
```
Try → Success? → Return data
     → Error?   → Return error message
```

## Project Structure Preview

```
blog-app/
├── app/
│   ├── page.tsx              # Home page
│   ├── posts/
│   │   ├── page.tsx          # All posts
│   │   └── [id]/
│   │       └── page.tsx      # Single post detail
│   ├── create/
│   │   └── page.tsx          # Create post form
│   └── api/
│       └── posts/
│           ├── route.ts      # GET/POST
│           └── [id]/
│               └── route.ts  # GET/PUT/DELETE
├── lib/
│   ├── db.ts                 # Database connection
│   └── validation.ts         # Input validation
├── types/
│   └── index.ts              # TypeScript types
└── database/
    └── schema.sql            # Database setup
```

## Getting Started

Ready to build? Start with [Project Setup](./project-setup)!

Or if you just want to see the code, jump to:
- [Database Design](./database-design)
- [Read Operation](./read-operation)
- [Create Operation](./create-operation)

## Important Notes

⚠️ **This is a tutorial** - In production, use additional security measures  
⚠️ **Test thoroughly** - Always test edge cases  
⚠️ **Follow best practices** - Security matters!  
⚠️ **Type safely** - Use TypeScript fully  

Let's build something amazing! 🚀
