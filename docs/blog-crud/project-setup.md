---
sidebar_position: 2
title: Project Setup
---

# 🚀 Project Setup

Let's set up a Next.js project with all the necessary tools and configurations.

## Prerequisites

Ensure you have installed:
- Node.js 18+ (Check with `node --version`)
- pnpm (or npm) - `pnpm --version`
- PostgreSQL database (local or cloud)
- A code editor (VS Code recommended)

## Step 1: Create Next.js Project

```bash
# Create a new Next.js app with all features
pnpm create next-app@latest blog-app --typescript --tailwind --eslint

# Navigate to project
cd blog-app
```

Follow the prompts and choose:
- ✅ TypeScript: Yes
- ✅ ESLint: Yes
- ✅ Tailwind CSS: Yes
- ✅ App Router: Yes
- ✅ Src directory: No

## Step 2: Install Dependencies

```bash
# PostgreSQL driver
pnpm add pg

# Environment variables
pnpm add dotenv

# Password hashing (for security)
pnpm add bcryptjs

# JWT tokens (for authentication)
pnpm add jsonwebtoken

# Validation library
pnpm add zod
```

## Step 3: Create Environment File

Create `.env.local` in the project root:

```bash
# Database connection string
# For local PostgreSQL: postgres://username:password@localhost:5432/blog_db
DATABASE_URL=postgres://user:password@localhost:5432/blog_db

# JWT secret (generate with: openssl rand -base64 32)
JWT_SECRET=your-secret-key-here

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Important**: Never commit `.env.local` to git! Add it to `.gitignore`.

## Step 4: Create Database Connection

Create `lib/db.ts`:

```typescript
import { Pool, QueryResult } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function query(text: string, params?: unknown[]): Promise<QueryResult> {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Executed query', { text, duration, rows: result.rowCount });
    return result;
  } catch (error) {
    console.error('Database error', { text, error });
    throw error;
  }
}

export default pool;
```

## Step 5: Create Database Connection Handler

Create `lib/dbConnect.ts`:

```typescript
import { query } from './db';
import { Pool } from 'pg';

let pool: Pool;

async function initializePool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }
  return pool;
}

export async function executeQuery(
  sql: string,
  values: unknown[] = []
) {
  const p = await initializePool();
  const result = await p.query(sql, values);
  return result;
}

export { executeQuery as db };
```

## Step 6: TypeScript Types

Create `types/index.ts`:

```typescript
export interface User {
  id: number;
  email: string;
  name: string;
  password: string;
  created_at: Date;
  updated_at: Date;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  excerpt: string;
  user_id: number;
  created_at: Date;
  updated_at: Date;
  author?: User;
}

export interface Comment {
  id: number;
  content: string;
  user_id: number;
  post_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
```

## Step 7: Validate Environment Variables

Create `lib/env.ts`:

```typescript
const requiredEnv = ['DATABASE_URL', 'JWT_SECRET'];

for (const env of requiredEnv) {
  if (!process.env[env]) {
    throw new Error(`Missing environment variable: ${env}`);
  }
}

export const config = {
  databaseUrl: process.env.DATABASE_URL!,
  jwtSecret: process.env.JWT_SECRET!,
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
};
```

## Step 8: Create API Response Helper

Create `lib/api-response.ts`:

```typescript
import { NextResponse } from 'next/server';

interface ApiResponseOptions {
  status?: number;
  message?: string;
}

export function successResponse<T>(
  data: T,
  options: ApiResponseOptions = {}
) {
  return NextResponse.json(
    {
      success: true,
      data,
      message: options.message || 'Success',
    },
    { status: options.status || 200 }
  );
}

export function errorResponse(
  error: string,
  options: ApiResponseOptions = {}
) {
  return NextResponse.json(
    {
      success: false,
      error,
      message: options.message || 'Error',
    },
    { status: options.status || 400 }
  );
}
```

## Step 9: Update .gitignore

Ensure `.gitignore` has:

```bash
# Environment variables
.env.local
.env.*.local

# Database
*.db
*.sql

# Node
node_modules/
.pnpm-store/

# Next.js
.next/
out/

# OS
.DS_Store
Thumbs.db
```

## Step 10: Verify Setup

Run the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) - you should see the default Next.js page.

## Checklist

- ✅ Next.js project created
- ✅ Dependencies installed
- ✅ `.env.local` configured
- ✅ Database connection file created
- ✅ TypeScript types defined
- ✅ Helper functions created
- ✅ `.gitignore` updated
- ✅ Dev server runs successfully

## Next Step

Now let's design the [Database Schema](./database-design)!
