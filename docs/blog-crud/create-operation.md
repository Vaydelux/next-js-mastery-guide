---
sidebar_position: 6
title: Create Operation (POST)
---

# ✍️ Create Operation - Creating Posts

The Create operation allows users to add new posts to the database.

## SQL Query

```sql
INSERT INTO posts (title, content, excerpt, slug, user_id, status)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id, created_at;
```

## Implementation Overview

### 1. Validation
- Check title is not empty
- Check content length
- Generate slug from title
- Verify user is authenticated

### 2. Create in Database
- Insert post record
- Return new post ID

### 3. Return Response
- Success: Return post with new ID
- Error: Return error message

## Key Concepts

- **Slug Generation**: Convert "My First Post" → "my-first-post"
- **Authentication**: Only logged-in users can create
- **Validation**: Sanitize input to prevent injection
- **Status**: Posts start as "draft" or "published"

## Coming Soon

Full implementation with code examples and forms!
