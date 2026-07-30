---
sidebar_position: 3
title: SQL Fundamentals
---

# SQL Fundamentals - Complete Guide

## What is SQL?

SQL (Structured Query Language) is the language for managing data in databases. It's used to:
- **CREATE** - Make tables and databases
- **INSERT** - Add data
- **SELECT** - Retrieve data
- **UPDATE** - Modify data
- **DELETE** - Remove data

## Data Types

```sql
-- Text
VARCHAR(100)      -- Variable length text (max 100)
TEXT              -- Unlimited text

-- Numbers
INTEGER           -- Whole numbers
DECIMAL(10, 2)    -- Decimals (10 digits, 2 after decimal)
FLOAT             -- Floating point numbers

-- Dates
DATE              -- 2024-01-15
TIMESTAMP         -- 2024-01-15 14:30:45
INTERVAL          -- Time duration

-- Others
BOOLEAN           -- true/false
UUID              -- Unique identifier
JSON              -- Store JSON data
```

## CREATE TABLE

```sql
CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  author_id INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50) DEFAULT 'draft'
);
```

**Key Constraints:**
- `PRIMARY KEY` - Unique identifier
- `NOT NULL` - Must have a value
- `DEFAULT` - Default value if not provided
- `UNIQUE` - Value must be unique
- `CHECK` - Value must meet condition

## INSERT - Adding Data

```sql
-- Basic insert
INSERT INTO posts (title, content, author_id)
VALUES ('My First Post', 'Hello World!', 1);

-- Insert multiple rows
INSERT INTO posts (title, content, author_id) VALUES
  ('Post 1', 'Content 1', 1),
  ('Post 2', 'Content 2', 1),
  ('Post 3', 'Content 3', 2);

-- Insert and return the new ID
INSERT INTO posts (title, content, author_id)
VALUES ('New Post', 'Content here', 1)
RETURNING id;
```

## SELECT - Retrieving Data

```sql
-- Get all posts
SELECT * FROM posts;

-- Get specific columns
SELECT id, title, created_at FROM posts;

-- With WHERE clause
SELECT * FROM posts WHERE author_id = 1;

-- With multiple conditions
SELECT * FROM posts 
WHERE author_id = 1 AND status = 'published';

-- Using OR
SELECT * FROM posts 
WHERE status = 'draft' OR status = 'archived';
```

## Filtering & Sorting

```sql
-- WHERE with different operators
SELECT * FROM posts WHERE id > 5;           -- Greater than
SELECT * FROM posts WHERE id <= 10;         -- Less than or equal
SELECT * FROM posts WHERE title != 'Spam';  -- Not equal
SELECT * FROM posts WHERE title LIKE 'My%'; -- Pattern matching

-- ORDER BY - Sorting
SELECT * FROM posts ORDER BY created_at DESC;  -- Newest first
SELECT * FROM posts ORDER BY title ASC;        -- A to Z

-- LIMIT - Get only N rows
SELECT * FROM posts LIMIT 10;

-- OFFSET - Skip rows
SELECT * FROM posts LIMIT 10 OFFSET 20;  -- Get rows 21-30
```

## UPDATE - Modifying Data

```sql
-- Update one row
UPDATE posts SET status = 'published' WHERE id = 1;

-- Update multiple columns
UPDATE posts 
SET status = 'published', updated_at = CURRENT_TIMESTAMP 
WHERE id = 1;

-- Update multiple rows
UPDATE posts SET status = 'archived' WHERE created_at < '2023-01-01';
```

## DELETE - Removing Data

```sql
-- Delete one row
DELETE FROM posts WHERE id = 1;

-- Delete multiple rows
DELETE FROM posts WHERE status = 'spam';

-- Delete all (be careful!)
DELETE FROM posts;

-- Check before deleting with SELECT
SELECT * FROM posts WHERE created_at < '2023-01-01';
```

## Aggregate Functions

```sql
-- COUNT - How many rows
SELECT COUNT(*) FROM posts;
SELECT COUNT(*) FROM posts WHERE author_id = 1;

-- SUM - Add up values
SELECT SUM(views) FROM posts;

-- AVG - Average value
SELECT AVG(views) FROM posts;

-- MIN/MAX - Smallest/largest
SELECT MIN(created_at), MAX(created_at) FROM posts;

-- GROUP BY - Group results
SELECT author_id, COUNT(*) as post_count 
FROM posts 
GROUP BY author_id;
```

## Advanced WHERE Clauses

### BETWEEN Operator
```sql
-- Find posts created between dates
SELECT * FROM posts WHERE created_at BETWEEN '2024-01-01' AND '2024-12-31';

-- Find posts with views between 100 and 1000
SELECT * FROM posts WHERE views BETWEEN 100 AND 1000;
```

### IN Operator
```sql
-- Find posts with specific status values
SELECT * FROM posts WHERE status IN ('published', 'featured');

-- Find authors with specific IDs
SELECT * FROM posts WHERE author_id IN (1, 2, 3, 5, 8);
```

### LIKE Pattern Matching
```sql
-- Starts with
SELECT * FROM posts WHERE title LIKE 'The%';

-- Ends with
SELECT * FROM posts WHERE title LIKE '%Guide';

-- Contains
SELECT * FROM posts WHERE title LIKE '%JavaScript%';

-- Single character wildcard
SELECT * FROM users WHERE name LIKE 'J_hn';  -- John, John, Jean
```

### NULL Handling
```sql
-- Find rows with NULL values
SELECT * FROM posts WHERE updated_at IS NULL;

-- Find rows without NULL values
SELECT * FROM posts WHERE updated_at IS NOT NULL;

-- Coalesce - use default if NULL
SELECT id, title, COALESCE(updated_at, created_at) AS last_modified 
FROM posts;
```

## String Functions

```sql
-- UPPER and LOWER
SELECT UPPER(title), LOWER(title) FROM posts;

-- LENGTH - string length
SELECT title, LENGTH(title) FROM posts WHERE LENGTH(title) > 50;

-- SUBSTRING - extract part of string
SELECT SUBSTRING(title, 1, 20) FROM posts;  -- First 20 characters

-- CONCAT - join strings
SELECT CONCAT(first_name, ' ', last_name) AS full_name FROM users;

-- REPLACE - replace text
SELECT REPLACE(content, 'old', 'new') FROM posts;

-- TRIM - remove whitespace
SELECT TRIM(title) FROM posts;
```

## Math Functions

```sql
-- ROUND - round numbers
SELECT ROUND(price, 2) FROM products;

-- CEIL and FLOOR
SELECT CEIL(price), FLOOR(price) FROM products;

-- ABS - absolute value
SELECT ABS(balance) FROM accounts;

-- Mathematical operations
SELECT 
    views,
    views * 2 AS doubled,
    views / 10 AS divided,
    SQRT(views) AS square_root
FROM posts;
```

## Date Functions

```sql
-- Current date/time
SELECT CURRENT_DATE;
SELECT CURRENT_TIMESTAMP;
SELECT NOW();

-- Extract parts from date
SELECT 
    EXTRACT(YEAR FROM created_at) AS year,
    EXTRACT(MONTH FROM created_at) AS month,
    EXTRACT(DAY FROM created_at) AS day
FROM posts;

-- Date arithmetic
SELECT 
    created_at,
    created_at + INTERVAL '1 day' AS tomorrow,
    created_at - INTERVAL '7 days' AS week_ago
FROM posts;

-- Age - calculate time difference
SELECT created_at, AGE(created_at) FROM posts;

-- Date formatting
SELECT to_char(created_at, 'YYYY-MM-DD HH:MI:SS') FROM posts;
```

## Complex GROUP BY

```sql
-- Group by with aggregate functions
SELECT 
    author_id,
    COUNT(*) AS total_posts,
    AVG(views) AS avg_views,
    MAX(views) AS max_views,
    MIN(views) AS min_views
FROM posts
GROUP BY author_id;

-- HAVING clause - filter groups
SELECT 
    author_id,
    COUNT(*) AS post_count
FROM posts
GROUP BY author_id
HAVING COUNT(*) > 5;  -- Only authors with more than 5 posts

-- Group by multiple columns
SELECT 
    author_id,
    status,
    COUNT(*) AS count
FROM posts
GROUP BY author_id, status;
```

## CASE Statements

```sql
-- Simple CASE
SELECT 
    id,
    title,
    CASE status
        WHEN 'published' THEN 'Live'
        WHEN 'draft' THEN 'In Progress'
        WHEN 'archived' THEN 'Old'
        ELSE 'Unknown'
    END AS status_label
FROM posts;

-- CASE with conditions
SELECT 
    id,
    views,
    CASE
        WHEN views > 10000 THEN 'Viral'
        WHEN views > 1000 THEN 'Popular'
        WHEN views > 100 THEN 'Trending'
        ELSE 'New'
    END AS popularity
FROM posts;

-- CASE in WHERE clause
SELECT * FROM posts
WHERE CASE
    WHEN status = 'published' THEN views > 100
    WHEN status = 'draft' THEN author_id = 1
    ELSE FALSE
END;
```

## Window Functions

```sql
-- ROW_NUMBER - rank rows
SELECT 
    id,
    title,
    views,
    ROW_NUMBER() OVER (ORDER BY views DESC) AS rank
FROM posts;

-- RANK with gaps
SELECT 
    id,
    title,
    views,
    RANK() OVER (ORDER BY views DESC) AS rank
FROM posts;

-- DENSE_RANK without gaps
SELECT 
    id,
    title,
    views,
    DENSE_RANK() OVER (ORDER BY views DESC) AS rank
FROM posts;

-- LAG and LEAD - access previous/next rows
SELECT 
    id,
    created_at,
    views,
    LAG(views, 1) OVER (ORDER BY created_at) AS prev_views,
    LEAD(views, 1) OVER (ORDER BY created_at) AS next_views
FROM posts;

-- Running total
SELECT 
    id,
    created_at,
    views,
    SUM(views) OVER (ORDER BY created_at) AS cumulative_views
FROM posts;

-- Partition by - calculate within groups
SELECT 
    author_id,
    id,
    views,
    AVG(views) OVER (PARTITION BY author_id) AS author_avg_views
FROM posts;
```

## DISTINCT

```sql
-- Get unique values
SELECT DISTINCT author_id FROM posts;

-- Unique combinations
SELECT DISTINCT author_id, status FROM posts;

-- Count distinct
SELECT COUNT(DISTINCT author_id) FROM posts;
```

## Compound Queries

### UNION - Combine results from multiple queries
```sql
-- UNION (removes duplicates)
SELECT name FROM users WHERE status = 'active'
UNION
SELECT name FROM users WHERE role = 'admin';

-- UNION ALL (keeps duplicates)
SELECT name FROM users WHERE status = 'active'
UNION ALL
SELECT name FROM users WHERE role = 'admin';
```

### INTERSECT - Common results
```sql
-- Find active admins
SELECT user_id FROM active_users
INTERSECT
SELECT user_id FROM admin_users;
```

### EXCEPT - Difference
```sql
-- Find users who are active but not admins
SELECT user_id FROM active_users
EXCEPT
SELECT user_id FROM admin_users;
```

## Subqueries

```sql
-- Subquery in WHERE
SELECT * FROM posts
WHERE author_id IN (
    SELECT id FROM users WHERE created_at > '2024-01-01'
);

-- Subquery with aggregate
SELECT * FROM posts
WHERE views > (
    SELECT AVG(views) FROM posts
);

-- Correlated subquery
SELECT id, title, views,
    (SELECT AVG(views) FROM posts p2 WHERE p2.author_id = p1.author_id) AS author_avg
FROM posts p1;

-- Subquery in FROM clause
SELECT * FROM (
    SELECT author_id, COUNT(*) as post_count
    FROM posts
    GROUP BY author_id
) AS author_stats
WHERE post_count > 10;
```

## CTEs (Common Table Expressions)

```sql
-- Simple CTE
WITH active_posts AS (
    SELECT * FROM posts WHERE status = 'published'
)
SELECT * FROM active_posts WHERE views > 100;

-- Multiple CTEs
WITH 
popular_posts AS (
    SELECT * FROM posts WHERE views > 1000
),
active_authors AS (
    SELECT * FROM users WHERE status = 'active'
)
SELECT p.* FROM popular_posts p
JOIN active_authors a ON p.author_id = a.id;

-- Recursive CTE (hierarchy)
WITH RECURSIVE numbers AS (
    SELECT 1 AS n
    UNION ALL
    SELECT n + 1 FROM numbers WHERE n < 10
)
SELECT * FROM numbers;
```

## Data Types Best Practices

```sql
-- Text
VARCHAR(255)     -- Most common, fixed max length
TEXT             -- When max length unknown
CHAR(10)         -- Fixed length (padded)

-- Numbers
BIGINT           -- Large integers (-9B to 9B)
INTEGER          -- Standard integers (-2B to 2B)
SMALLINT         -- Small integers (-32K to 32K)
DECIMAL(10, 2)   -- Exact decimals (prices)
FLOAT            -- Approximate (scientific data)

-- Identifiers
BIGSERIAL        -- Auto-incrementing big int (preferred)
SERIAL           -- Auto-incrementing int
UUID             -- Universal unique identifier

-- Temporal
DATE             -- Just date
TIME             -- Just time
TIMESTAMP        -- Full datetime (always use)
TIMESTAMPTZ      -- With timezone (better for global apps)
INTERVAL         -- Duration

-- Boolean
BOOLEAN          -- true/false (not bit)

-- JSON
JSON             -- Flexible data structure
JSONB            -- Binary JSON (better performance)
```

## Performance Considerations

```sql
-- Index for faster queries
CREATE INDEX idx_posts_author ON posts(author_id);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_created ON posts(created_at);

-- Multi-column index
CREATE INDEX idx_posts_author_status ON posts(author_id, status);

-- Full-text search
CREATE INDEX idx_posts_search ON posts USING gin(to_tsvector('english', content));

-- Analyze query performance
EXPLAIN ANALYZE
SELECT * FROM posts WHERE author_id = 1 AND status = 'published';
```

## Common SQL Mistakes

1. **Using = for NULL**: Use IS NULL instead
2. **String comparison**: Use ILIKE for case-insensitive
3. **Division by zero**: Use CASE to check
4. **Missing DISTINCT**: Can cause inflated counts in JOINs
5. **Inefficient sorting**: Sort after filtering

## Quiz: SQL Fundamentals

**Question 1**: What's the difference between COUNT(*) and COUNT(DISTINCT id)?
- COUNT(*) counts all rows
- COUNT(DISTINCT id) counts unique IDs

**Question 2**: When should you use HAVING vs WHERE?
- WHERE filters rows before grouping
- HAVING filters groups after aggregation

**Question 3**: What does UNION do?
- Combines results from multiple queries
- Removes duplicates (UNION ALL keeps them)

## Key Takeaways

✅ SQL is the language for database operations  
✅ SELECT retrieves data, WHERE filters it  
✅ GROUP BY aggregates data, HAVING filters groups  
✅ Window functions enable complex analytics  
✅ CTEs make complex queries readable  
✅ Index keys for better performance  
✅ Always use IS NULL for NULL comparisons  

## Next Steps

- Learn [CRUD Operations](./crud-operations) to implement in applications
- Master [Relationships & Joins](./relationships-and-joins) for complex queries
- Advanced [Indexing & Performance](./indexing-performance) for optimization
