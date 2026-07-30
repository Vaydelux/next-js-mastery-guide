---
sidebar_position: 2
title: Database Setup & Configuration
---

# Database Setup & Configuration

Learn how to set up PostgreSQL and connect it to your Node.js application.

## Install PostgreSQL

### macOS
```bash
brew install postgresql@15
brew services start postgresql@15
```

### Ubuntu/Debian
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo service postgresql start
```

### Windows
Download from [postgresql.org](https://www.postgresql.org/download/windows/)

## Create a Database

```sql
-- Connect to PostgreSQL
psql -U postgres

-- Create a new database
CREATE DATABASE blog_db;

-- Connect to your database
\c blog_db

-- Create a user
CREATE USER blog_user WITH PASSWORD 'secure_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE blog_db TO blog_user;
```

## Connect from Node.js

Install the `pg` package:

```bash
pnpm add pg
```

Create a connection file (`lib/db.js`):

```javascript
import pg from 'pg';

const pool = new pg.Pool({
  user: 'blog_user',
  password: 'secure_password',
  host: 'localhost',
  port: 5432,
  database: 'blog_db',
});

export default pool;
```

## Environment Variables

Create `.env.local`:

```
DATABASE_URL=postgresql://blog_user:secure_password@localhost:5432/blog_db
```

Load in your app:

```javascript
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
```

## Verify Connection

```javascript
import pool from './lib/db.js';

pool.query('SELECT NOW();', (err, res) => {
  if (err) console.error('Connection failed:', err);
  else console.log('Connected at:', res.rows[0]);
});
```

## Next Steps

- Learn [SQL Fundamentals](./sql-fundamentals)
- Master [CRUD Operations](./crud-operations)
