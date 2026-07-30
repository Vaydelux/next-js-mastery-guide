---
sidebar_position: 1
title: Deployment on Vercel
---

# Deploying to Vercel

Deploy your Next.js application in seconds.

## One-Click Deployment

```bash
# Push to GitHub
git push origin main

# Deploy via Vercel Dashboard
# https://vercel.com/new -> Select GitHub repo
```

## Environment Variables

Create `.env.local` locally:
```
DATABASE_URL=postgresql://user:pass@host/db
NEXT_PUBLIC_API_URL=https://api.example.com
SECRET_KEY=your-secret
```

Add to Vercel Dashboard:
- Settings → Environment Variables
- Add each variable
- Redeploy

## Database Connection

```typescript
// lib/db.ts
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
});

export default pool;
```

## Serverless Functions

API routes are automatically serverless:

```typescript
// app/api/posts/route.ts
export async function GET() {
  // This runs on Vercel's serverless platform
  const result = await db.query('SELECT * FROM posts');
  return Response.json(result.rows);
}
```

## Logs & Monitoring

View logs:
```bash
vercel logs
vercel logs app.vercel.app
```

## Custom Domain

- Settings → Domains
- Add custom domain
- Update DNS records

## Rollback

```bash
vercel rollback
# or choose specific deployment from dashboard
```

## Key Takeaways

✅ Deploy directly from GitHub  
✅ Automatic HTTPS and CDN  
✅ Instant rollback capability  
✅ Serverless functions scale automatically  

## Next Steps

Learn [Security Best Practices](../security/security-guide).
