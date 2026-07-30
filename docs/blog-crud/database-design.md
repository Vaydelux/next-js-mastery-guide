---
sidebar_position: 3
title: Database Design
---

import FolderStructure from '../../src/components/FolderStructure';
import Quiz from '../../src/components/Quiz';

# 🗄️ Database Design

Before writing any code, we need to design our database schema. This defines how data is organized and related.

## Blog Application Data Model

Our blog system has three main entities:

```
USERS
├── Can create posts
├── Can create comments
└── Posts and comments have author information

POSTS
├── Belong to users
├── Can have many comments
└── Include title, content, and timestamps

COMMENTS
├── Belong to posts
├── Belong to users
└── Include content and timestamps
```

## Users Table

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    bio TEXT,
    avatar_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Columns:**
- `id` - Unique identifier (auto-incremented)
- `email` - User email (must be unique)
- `password` - Hashed password
- `name` - Display name
- `bio` - User bio/description
- `avatar_url` - Profile picture URL
- `created_at` - When account was created
- `updated_at` - When profile was last updated

## Posts Table

```sql
CREATE TABLE posts (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    excerpt VARCHAR(500),
    slug VARCHAR(255) UNIQUE NOT NULL,
    user_id INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'draft',
    views INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Columns:**
- `id` - Unique post identifier
- `title` - Post title
- `content` - Full post content
- `excerpt` - Short preview (max 500 chars)
- `slug` - URL-friendly version (e.g., "learning-sql")
- `user_id` - Who wrote it (foreign key to users)
- `status` - "draft" or "published"
- `views` - View counter
- `created_at` - Publication date
- `updated_at` - Last modified date
- `FOREIGN KEY` - Ensures user_id references a real user

**On Delete Cascade**: If user is deleted, their posts are also deleted.

## Comments Table

```sql
CREATE TABLE comments (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    post_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Columns:**
- `id` - Unique comment ID
- `content` - Comment text
- `post_id` - Which post it's on
- `user_id` - Who wrote it
- `created_at` - When posted
- `updated_at` - When edited

## Complete Schema File

Create `database/schema.sql`:

```sql
-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    bio TEXT,
    avatar_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create posts table
CREATE TABLE IF NOT EXISTS posts (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    excerpt VARCHAR(500),
    slug VARCHAR(255) UNIQUE NOT NULL,
    user_id INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
    views INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    post_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at);
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments(post_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
```

## Set Up Database

### Local PostgreSQL

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE blog_db;

# Connect to it
\c blog_db

# Run schema file
\i database/schema.sql

# List tables
\dt

# Exit
\q
```

### Cloud PostgreSQL (Neon or Supabase)

1. Get your connection string from your provider
2. Update `.env.local`:
```
DATABASE_URL=postgres://user:password@host:port/database
```

3. Run the schema:
```bash
psql $DATABASE_URL -f database/schema.sql
```

## Relationships Diagram

```
users (1) ──────────── (many) posts
  │                        │
  │                        └─── status: draft|published
  │                        └─── slug: URL-friendly
  │
  └─────────── (many) comments ────── (many) posts
                │
                └─── post_id (foreign key)
```

## Query Examples

### Join Users and Posts

```sql
-- Get all posts with author information
SELECT 
    posts.*,
    users.name AS author_name,
    users.email AS author_email
FROM posts
JOIN users ON posts.user_id = users.id
WHERE posts.status = 'published'
ORDER BY posts.created_at DESC;
```

### Get Post with Comments

```sql
-- Get a post and all its comments with authors
SELECT 
    p.id,
    p.title,
    p.content,
    c.id AS comment_id,
    c.content AS comment_content,
    u.name AS comment_author
FROM posts p
LEFT JOIN comments c ON p.id = c.post_id
LEFT JOIN users u ON c.user_id = u.id
WHERE p.id = 1
ORDER BY c.created_at DESC;
```

## Important Constraints

### NOT NULL
Columns that must have a value:
- `email`, `password`, `name` (users)
- `title`, `content`, `slug` (posts)
- `content` (comments)

### UNIQUE
Values that can't repeat:
- `email` (one email per user)
- `slug` (one slug per post - for URLs)

### FOREIGN KEY
Ensures referential integrity:
- Every `user_id` in posts must exist in users
- Every `post_id` in comments must exist in posts

### CHECK
Ensures valid values:
- Post status must be 'draft' or 'published'

## Indexing

Indexes speed up queries:

```sql
-- These help queries run fast
CREATE INDEX idx_posts_user_id ON posts(user_id);     -- Find posts by author
CREATE INDEX idx_posts_created_at ON posts(created_at); -- Find recent posts
CREATE INDEX idx_comments_post_id ON comments(post_id); -- Find comments on a post
```

## Quiz: Database Design

<Quiz
  question="What does ON DELETE CASCADE do?"
  options={[
    "Prevents deletion of related records",
    "Automatically deletes related records when parent is deleted",
    "Creates a backup before deletion",
    "Requires user confirmation before deletion"
  ]}
  correctAnswer={1}
  explanation="ON DELETE CASCADE automatically deletes child records (like posts) when the parent (like user) is deleted. This maintains referential integrity."
/>

<Quiz
  question="Why use a SLUG field in posts?"
  options={[
    "To store the post title",
    "For URL-friendly post links (e.g., /blog/learning-sql)",
    "To count views",
    "To store author information"
  ]}
  correctAnswer={1}
  explanation="A slug is a URL-friendly version of the title. Instead of /posts/123, users see /posts/learning-sql which is much cleaner and better for SEO."
/>

## Checklist

- ✅ Understand the three tables (users, posts, comments)
- ✅ Know the relationships between tables
- ✅ Created `database/schema.sql`
- ✅ Database created and schema applied
- ✅ Can write simple JOIN queries

## Next Step

Let's organize our code with a [Folder Structure](./folder-structure)!
