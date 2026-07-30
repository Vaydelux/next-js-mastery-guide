---
sidebar_position: 1
title: Advanced SQL Mastery
description: Production-grade SQL patterns, optimization, and architecture
---

# Advanced SQL Mastery

Master advanced SQL for high-performance databases.

## Window Functions - Analytics and Rankings

Powerful for aggregations with row context:

```sql
-- Basic window function
SELECT
  employee_id,
  salary,
  department,
  AVG(salary) OVER (PARTITION BY department) AS dept_avg_salary
FROM employees;

-- ROW_NUMBER - Unique ranking
SELECT
  employee_id,
  salary,
  ROW_NUMBER() OVER (ORDER BY salary DESC) AS rank
FROM employees;

-- RANK - Ranking with ties
SELECT
  employee_id,
  salary,
  RANK() OVER (ORDER BY salary DESC) AS rank,
  DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rank
FROM employees;
-- ROW_NUMBER: 1, 2, 3, 4
-- RANK: 1, 2, 2, 4
-- DENSE_RANK: 1, 2, 2, 3

-- LAG and LEAD - Access previous/next rows
SELECT
  date,
  revenue,
  LAG(revenue) OVER (ORDER BY date) AS previous_day,
  LEAD(revenue) OVER (ORDER BY date) AS next_day,
  revenue - LAG(revenue) OVER (ORDER BY date) AS day_over_day_change
FROM daily_revenue;

-- FIRST_VALUE and LAST_VALUE - Get first/last value in window
SELECT
  employee_id,
  salary,
  FIRST_VALUE(salary) OVER (ORDER BY hire_date) AS first_salary,
  LAST_VALUE(salary) OVER (ORDER BY hire_date) AS latest_salary
FROM employees;

-- Running totals
SELECT
  date,
  revenue,
  SUM(revenue) OVER (ORDER BY date) AS running_total,
  SUM(revenue) OVER (ORDER BY date ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS moving_avg_3day
FROM daily_revenue;
```

## Common Table Expressions (CTEs) - WITH Clause

Make complex queries readable:

```sql
-- Simple CTE
WITH recent_users AS (
  SELECT id, name, email, created_at
  FROM users
  WHERE created_at > NOW() - INTERVAL '30 days'
)
SELECT * FROM recent_users;

-- Multiple CTEs
WITH active_users AS (
  SELECT id, name FROM users WHERE active = true
),
user_posts AS (
  SELECT user_id, COUNT(*) as post_count
  FROM posts
  GROUP BY user_id
)
SELECT
  au.id,
  au.name,
  COALESCE(up.post_count, 0) as posts
FROM active_users au
LEFT JOIN user_posts up ON au.id = up.user_id;

-- Recursive CTE - hierarchical data
WITH RECURSIVE category_hierarchy AS (
  -- Base case: root categories
  SELECT id, name, parent_id, 0 as level
  FROM categories
  WHERE parent_id IS NULL
  
  UNION ALL
  
  -- Recursive case: subcategories
  SELECT c.id, c.name, c.parent_id, ch.level + 1
  FROM categories c
  JOIN category_hierarchy ch ON c.parent_id = ch.id
  WHERE ch.level < 5  -- Limit recursion depth
)
SELECT * FROM category_hierarchy ORDER BY level, name;
```

## Advanced Query Optimization

Write efficient queries:

```sql
-- Problem: N+1 queries
-- Bad: Fetching author separately for each post
SELECT * FROM posts;
-- Then for each post: SELECT * FROM users WHERE id = post.user_id;

-- Solution 1: JOIN
SELECT
  p.id,
  p.title,
  u.name as author_name,
  u.email
FROM posts p
JOIN users u ON p.user_id = u.id;

-- Solution 2: LEFT JOIN (include posts without authors)
SELECT
  p.id,
  p.title,
  COALESCE(u.name, 'Unknown') as author_name
FROM posts p
LEFT JOIN users u ON p.user_id = u.id;

-- Explain query plan
EXPLAIN ANALYZE
SELECT p.*, u.name FROM posts p JOIN users u ON p.user_id = u.id;

-- Add indexes for slow queries
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at);
CREATE INDEX idx_posts_title ON posts(title);

-- Partial index (only active posts)
CREATE INDEX idx_posts_active ON posts(created_at)
WHERE deleted_at IS NULL;

-- Composite index (multiple columns)
CREATE INDEX idx_posts_user_created ON posts(user_id, created_at);
```

## JSON Operations

Store and query JSON data:

```sql
-- Store JSON
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255),
  metadata JSONB  -- JSONB for better performance
);

INSERT INTO products (name, metadata) VALUES (
  'Widget',
  '{"color": "blue", "size": "large", "specs": {"weight": 2.5, "dimensions": [10, 20, 15]}}'
);

-- Query JSON
SELECT
  name,
  metadata->>'color' as color,                    -- Extract as text
  (metadata->'specs'->>'weight')::FLOAT as weight, -- Type casting
  metadata->'specs'->'dimensions'->0 as first_dim  -- Array access
FROM products;

-- JSON aggregation
SELECT
  user_id,
  jsonb_agg(jsonb_build_object(
    'id', id,
    'title', title,
    'created_at', created_at
  )) as posts
FROM posts
GROUP BY user_id;

-- Search in JSON
SELECT * FROM products
WHERE metadata @> '{"color": "blue"}';  -- Contains
```

## Transactions and Isolation

Ensure data consistency:

```sql
-- ACID transactions
BEGIN;

  -- Multiple operations are atomic
  UPDATE accounts SET balance = balance - 100 WHERE id = 1;
  UPDATE accounts SET balance = balance + 100 WHERE id = 2;
  
  -- Either both succeed or both fail
COMMIT;

-- Savepoints for partial rollback
BEGIN;

  INSERT INTO logs (message) VALUES ('Starting transfer');
  SAVEPOINT before_transfer;
  
  UPDATE accounts SET balance = balance - 100 WHERE id = 1;
  -- ERROR! Account doesn't exist, rollback to savepoint
  ROLLBACK TO before_transfer;
  
  INSERT INTO logs (message) VALUES ('Transfer failed');
COMMIT;

-- Isolation levels
SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;    -- Most permissive
SET TRANSACTION ISOLATION LEVEL READ COMMITTED;      -- Default
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;        -- Most strict

-- Row-level locking
BEGIN;
  SELECT * FROM users WHERE id = 1 FOR UPDATE;  -- Lock row
  UPDATE users SET balance = balance + 50 WHERE id = 1;
COMMIT;
```

## Performance Monitoring

Track and optimize performance:

```sql
-- Find slow queries
SELECT
  query,
  calls,
  mean_time,
  total_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;

-- Table size
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Index usage
SELECT
  schemaname,
  tablename,
  indexname,
  idx_scan
FROM pg_stat_user_indexes
WHERE idx_scan = 0  -- Unused indexes
ORDER BY pg_relation_size(indexrelid) DESC;

-- Monitor locks
SELECT
  pid,
  query,
  query_start,
  state
FROM pg_stat_activity
WHERE state = 'active';
```

## Key Takeaways

✅ Window functions enable advanced analytics  
✅ CTEs make complex queries readable  
✅ Proper indexes dramatically improve performance  
✅ JOINs eliminate N+1 queries  
✅ Transactions ensure consistency  
✅ JSON operations enable flexible storage  
✅ Monitor and profile for optimization  

