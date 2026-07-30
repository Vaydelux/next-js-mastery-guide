---
sidebar_position: 1
title: Folder Structure Checklist
---

# ✅ Complete Folder Structure Checklist

Use this checklist to ensure your project is properly organized.

## Root Files

- [ ] `.env.local` - Environment variables (NOT in git)
- [ ] `.gitignore` - Exclude files from git
- [ ] `package.json` - Dependencies and scripts
- [ ] `tsconfig.json` - TypeScript config
- [ ] `next.config.js` - Next.js config
- [ ] `postcss.config.js` - PostCSS config
- [ ] `tailwind.config.js` - Tailwind config
- [ ] `eslint.config.js` - ESLint config
- [ ] `README.md` - Project documentation

## App Router Structure

### Pages
- [ ] `app/page.tsx` - Homepage
- [ ] `app/layout.tsx` - Root layout
- [ ] `app/(auth)/login/page.tsx` - Login page
- [ ] `app/(auth)/register/page.tsx` - Register page
- [ ] `app/posts/page.tsx` - Posts listing
- [ ] `app/posts/[id]/page.tsx` - Post detail
- [ ] `app/posts/create/page.tsx` - Create post form
- [ ] `app/dashboard/page.tsx` - User dashboard

### API Routes
- [ ] `app/api/auth/login/route.ts`
- [ ] `app/api/auth/register/route.ts`
- [ ] `app/api/auth/logout/route.ts`
- [ ] `app/api/posts/route.ts` - GET all, POST create
- [ ] `app/api/posts/[id]/route.ts` - GET, PUT, DELETE
- [ ] `app/api/posts/search/route.ts` - Search posts
- [ ] `app/api/comments/route.ts` - GET, POST comments
- [ ] `app/api/comments/[id]/route.ts` - GET, PUT, DELETE

## Components

### UI Components
- [ ] `components/ui/Button.tsx`
- [ ] `components/ui/Input.tsx`
- [ ] `components/ui/Modal.tsx`
- [ ] `components/ui/Card.tsx`
- [ ] `components/ui/LoadingSpinner.tsx`

### Feature Components
- [ ] `components/Navbar.tsx`
- [ ] `components/Footer.tsx`
- [ ] `components/PostCard.tsx`
- [ ] `components/PostsList.tsx`
- [ ] `components/PostForm.tsx`
- [ ] `components/Comments.tsx`
- [ ] `components/CommentForm.tsx`

## Library Functions

### Database
- [ ] `lib/db.ts` - Database connection
- [ ] `lib/dbConnect.ts` - Query helper
- [ ] `lib/posts.ts` - Post queries
- [ ] `lib/users.ts` - User queries
- [ ] `lib/comments.ts` - Comment queries

### Utilities
- [ ] `lib/env.ts` - Environment config
- [ ] `lib/api-response.ts` - API helpers
- [ ] `lib/validation.ts` - Input validation
- [ ] `lib/auth.ts` - Auth logic
- [ ] `lib/slugify.ts` - Slug generation
- [ ] `lib/utils.ts` - General utilities

## React Hooks

- [ ] `hooks/useAuth.ts` - Authentication
- [ ] `hooks/usePosts.ts` - Posts data
- [ ] `hooks/usePost.ts` - Single post
- [ ] `hooks/useForm.ts` - Form handling
- [ ] `hooks/useComments.ts` - Comments

## Types

- [ ] `types/index.ts` - All TypeScript interfaces
  - [ ] `User` interface
  - [ ] `Post` interface
  - [ ] `Comment` interface
  - [ ] `ApiResponse` interface

## Database

- [ ] `database/schema.sql` - Table definitions
- [ ] `database/seed.sql` - Sample data (optional)

## Public & Styles

- [ ] `public/images/` - Static images
- [ ] `styles/globals.css` - Global styles

## Configuration Files

### package.json Scripts

- [ ] `"dev"` - Start dev server
- [ ] `"build"` - Build for production
- [ ] `"start"` - Start production server
- [ ] `"lint"` - Run ESLint
- [ ] `"type-check"` - Run TypeScript check
- [ ] `"test"` - Run tests (optional)

### .env.local Variables

- [ ] `DATABASE_URL` - PostgreSQL connection
- [ ] `JWT_SECRET` - JWT signing key
- [ ] `NEXT_PUBLIC_APP_URL` - App URL

## Git Setup

- [ ] `.gitignore` includes:
  - [ ] `.env.local`
  - [ ] `node_modules/`
  - [ ] `.next/`
  - [ ] `.DS_Store`
  - [ ] `*.db`

## Development Setup

- [ ] Run `pnpm dev` successfully
- [ ] TypeScript compiles without errors
- [ ] ESLint passes all files
- [ ] Database connection works

## Project Quality

- [ ] No unused imports
- [ ] Consistent naming conventions
- [ ] Comments on complex logic
- [ ] Error handling in all APIs
- [ ] Loading states in components
- [ ] No console.log in production code

## Documentation

- [ ] `README.md` with:
  - [ ] Setup instructions
  - [ ] Available scripts
  - [ ] Project structure explanation
  - [ ] Environment variables list
  - [ ] Deployment instructions

## Before Deployment

- [ ] All environment variables set
- [ ] Database migrations run
- [ ] Build completes successfully
- [ ] No TypeScript errors
- [ ] No ESLint warnings
- [ ] All tests pass
- [ ] Sensitive data not committed

## Scoring

- 80-100%: ✅ Project ready for deployment
- 60-79%: ⚠️ Missing some non-critical items
- Below 60%: ❌ Major gaps - review setup

**Total checks**: 100+ items

**Your progress**: _____ / 100+
