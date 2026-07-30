---
sidebar_position: 4
title: CRUD Operations
---

# CRUD Operations

CRUD = Create, Read, Update, Delete. The four basic operations.

## CREATE (INSERT)

Adding new data:

```sql
INSERT INTO posts (title, content, author_id, status)
VALUES ('First Post', 'Hello World', 1, 'draft')
RETURNING id, created_at;
```

In Node.js:

```javascript
const result = await pool.query(
  'INSERT INTO posts (title, content, author_id) VALUES ($1, $2, $3) RETURNING *',
  ['First Post', 'Hello World', 1]
);
const newPost = result.rows[0];
```

## READ (SELECT)

Getting data:

```sql
-- One post
SELECT * FROM posts WHERE id = 1;

-- All posts
SELECT * FROM posts;

-- With filtering
SELECT * FROM posts WHERE author_id = 1 AND status = 'published';
```

In Node.js:

```javascript
// Get all posts
const result = await pool.query('SELECT * FROM posts');
const posts = result.rows;

// Get one post
const result = await pool.query('SELECT * FROM posts WHERE id = $1', [1]);
const post = result.rows[0];
```

## UPDATE

Changing existing data:

```sql
UPDATE posts 
SET title = 'Updated Title', updated_at = CURRENT_TIMESTAMP
WHERE id = 1
RETURNING *;
```

In Node.js:

```javascript
const result = await pool.query(
  'UPDATE posts SET title = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
  ['New Title', 1]
);
const updatedPost = result.rows[0];
```

## DELETE

Removing data:

```sql
DELETE FROM posts WHERE id = 1 RETURNING id;
```

In Node.js:

```javascript
const result = await pool.query(
  'DELETE FROM posts WHERE id = $1 RETURNING id',
  [1]
);
console.log('Deleted post:', result.rows[0].id);
```

## Next Steps

Learn [Relationships & Joins](./relationships-and-joins)
