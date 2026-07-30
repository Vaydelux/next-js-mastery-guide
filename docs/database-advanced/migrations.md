---
sidebar_position: 1
title: Database Migrations
---

# Database Migrations

Safely evolve your database schema over time.

## What are Migrations?

Migrations are version-controlled SQL scripts that modify your database schema safely and repeatably.

## Schema Evolution

```sql
-- v001_create_users.sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- v002_add_age.sql
ALTER TABLE users ADD COLUMN age INTEGER;

-- v003_add_profile.sql
ALTER TABLE users ADD COLUMN bio TEXT;
ALTER TABLE users ADD COLUMN avatar_url VARCHAR(255);
```

## Using Migration Tools

### With Node.js (Knex.js)

```bash
npm install knex
npx knex migrate:make create_posts
```

```javascript
// migrations/001_create_posts.js
exports.up = function(knex) {
  return knex.schema.createTable('posts', function(table) {
    table.increments('id');
    table.string('title').notNullable();
    table.text('content').notNullable();
    table.integer('author_id').notNullable();
    table.timestamps(true, true);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('posts');
};
```

Run migrations:
```bash
npx knex migrate:latest
npx knex migrate:rollback
```

### With Drizzle ORM

```typescript
// drizzle/0001_users.sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

// Run
npx drizzle-kit push
```

## Best Practices

1. **One schema change per migration**
2. **Always write down() to rollback**
3. **Test on copy of production data**
4. **Run migrations during low-traffic times**
5. **Keep migrations small and focused**

## Complex Migrations

```sql
-- Add column with default
ALTER TABLE posts ADD COLUMN status VARCHAR(50) DEFAULT 'draft';

-- Add constraint
ALTER TABLE posts ADD CONSTRAINT check_status 
  CHECK (status IN ('draft', 'published', 'archived'));

-- Create index
CREATE INDEX idx_posts_author ON posts(author_id);

-- Add foreign key
ALTER TABLE posts ADD CONSTRAINT fk_posts_author
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE;

-- Rename column
ALTER TABLE posts RENAME COLUMN status TO post_status;
```

## Rollback Strategy

```javascript
// Safe rollback example
exports.up = async function(knex) {
  // Create new column
  await knex.schema.table('posts', (table) => {
    table.string('slug');
  });
  
  // Migrate data
  await knex('posts').update({
    slug: knex.raw('LOWER(REPLACE(title, \' \', \'-\'))')
  });
};

exports.down = async function(knex) {
  // Simply drop the column
  return knex.schema.table('posts', (table) => {
    table.dropColumn('slug');
  });
};
```

## Next Steps

Learn [Database Performance](./performance) for optimization.
