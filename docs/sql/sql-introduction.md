---
sidebar_position: 1
title: SQL Introduction
---

import Quiz from '../../src/components/Quiz';

# 🗄️ SQL Introduction

SQL (Structured Query Language) is the language for working with databases. Every modern application stores and retrieves data using SQL.

## What is a Database?

A database is an **organized collection of data** stored on a server. Think of it like a digital filing system.

### Relational Databases

Data is organized in **tables** (like spreadsheets):

```
Table: users
┌────┬────────┬──────────────────┬─────────┐
│ id │ name   │ email            │ age     │
├────┼────────┼──────────────────┼─────────┤
│ 1  │ Alice  │ alice@example.com│ 25      │
│ 2  │ Bob    │ bob@example.com  │ 30      │
│ 3  │ Carol  │ carol@example.com│ 28      │
└────┴────────┴──────────────────┴─────────┘

Table: posts
┌────┬────────────────────┬───────────┬─────────┐
│ id │ title              │ user_id   │ date    │
├────┼────────────────────┼───────────┼─────────┤
│ 1  │ Learning SQL       │ 1         │ 2024-01 │
│ 2  │ Web Development    │ 2         │ 2024-01 │
│ 3  │ Database Design    │ 1         │ 2024-02 │
└────┴────────────────────┴───────────┴─────────┘
```

## Why PostgreSQL?

PostgreSQL is a robust, production-ready database:

✅ **Open source** - Free to use  
✅ **Powerful** - Advanced features  
✅ **Reliable** - ACID compliance  
✅ **Scalable** - Handles large datasets  
✅ **Popular** - Widely used in production  

## Basic SQL Concepts

### CRUD Operations

| Operation | SQL Command | Purpose |
|-----------|-------------|---------|
| **C**reate | INSERT | Add new data |
| **R**ead | SELECT | Retrieve data |
| **U**pdate | UPDATE | Modify existing data |
| **D**elete | DELETE | Remove data |

### Basic SELECT

```sql
-- Get all users
SELECT * FROM users;

-- Get specific columns
SELECT id, name, email FROM users;

-- With a condition
SELECT * FROM users WHERE age > 25;
```

### INSERT

```sql
-- Add a new user
INSERT INTO users (name, email, age)
VALUES ('David', 'david@example.com', 32);
```

### UPDATE

```sql
-- Update Alice's age
UPDATE users
SET age = 26
WHERE name = 'Alice';
```

### DELETE

```sql
-- Delete a user
DELETE FROM users
WHERE id = 3;
```

## Tables and Columns

Tables have:
- **Column names** - Define what data is stored
- **Data types** - Specify what kind of values

### Common Data Types

```sql
VARCHAR(100)  -- Text up to 100 characters
TEXT          -- Long text
INTEGER       -- Whole numbers
DECIMAL(10,2) -- Numbers with decimals
BOOLEAN       -- true/false
DATE          -- Date (2024-01-15)
TIMESTAMP     -- Date and time
UUID          -- Unique identifier
```

### Creating a Table

```sql
CREATE TABLE posts (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    user_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Data Integrity

### NOT NULL
```sql
title VARCHAR(255) NOT NULL  -- Must have a value
```

### PRIMARY KEY
```sql
id SERIAL PRIMARY KEY  -- Unique identifier for each row
```

### FOREIGN KEY
```sql
CREATE TABLE posts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

This ensures `user_id` in posts matches a valid user.

## Quiz: SQL Basics

<Quiz
  question="What does CRUD stand for?"
  options={[
    "Create, Read, Update, Delete",
    "Copy, Retrieve, Use, Display",
    "Check, Register, Upload, Download",
    "Compile, Run, Upload, Deploy"
  ]}
  correctAnswer={0}
  explanation="CRUD represents the four basic database operations: Create (INSERT), Read (SELECT), Update (UPDATE), and Delete (DELETE)."
/>

<Quiz
  question="Which SQL command is used to add new data to a table?"
  options={[
    "SELECT",
    "UPDATE",
    "INSERT",
    "CREATE"
  ]}
  correctAnswer={2}
  explanation="INSERT adds new rows to a table. SELECT retrieves data, UPDATE modifies data, and CREATE creates tables."
/>

## Key Takeaways

✅ SQL queries data stored in **tables**  
✅ CRUD operations handle **all data manipulations**  
✅ Data types ensure **data quality**  
✅ Relationships connect **related data**  

## Next Steps

Let's learn how to [Set Up a PostgreSQL Database](./database-setup)!
