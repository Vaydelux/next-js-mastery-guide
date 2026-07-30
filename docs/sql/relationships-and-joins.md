---
sidebar_position: 5
title: Relationships & Joins
---

# Relationships & Joins

## Foreign Keys

Connect tables together:

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);

CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255),
  user_id INTEGER REFERENCES users(id)
);
```

## JOINS

Combine data from multiple tables:

```sql
-- INNER JOIN (only matching rows)
SELECT posts.title, users.name
FROM posts
INNER JOIN users ON posts.user_id = users.id;

-- LEFT JOIN (include unmatched posts)
SELECT posts.title, users.name
FROM posts
LEFT JOIN users ON posts.user_id = users.id;
```

## One-to-Many

One user has many posts:

```sql
SELECT users.name, COUNT(posts.id) as post_count
FROM users
LEFT JOIN posts ON users.id = posts.user_id
GROUP BY users.id;
```

## Next Steps

Learn [Indexing & Performance](./indexing-performance)
