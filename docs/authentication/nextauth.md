---
sidebar_position: 1
title: Authentication with NextAuth.js
---

# Authentication with NextAuth.js

Secure user authentication in Next.js applications.

## Setup

```bash
npm install next-auth
```

```typescript
// app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }
        
        // Find user in database
        const user = await db.query(
          'SELECT * FROM users WHERE email = $1',
          [credentials.email]
        );
        
        if (!user.rows[0]) {
          return null;
        }
        
        // Verify password
        const isValid = await bcrypt.compare(
          credentials.password,
          user.rows[0].password_hash
        );
        
        if (!isValid) {
          return null;
        }
        
        return {
          id: user.rows[0].id,
          email: user.rows[0].email,
          name: user.rows[0].name
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      return session;
    }
  },
  pages: {
    signIn: '/auth/login'
  }
});

export { handler as GET, handler as POST };
```

## Protected Routes

```typescript
// middleware.ts
import { auth } from '@/auth';

export function middleware(request: Request) {
  const session = auth();
  
  if (!session && request.nextUrl.pathname.startsWith('/dashboard')) {
    return Response.redirect(new URL('/auth/login', request.url));
  }
}
```

## Key Takeaways

✅ NextAuth.js handles authentication securely  
✅ Protect routes with middleware  
✅ Hash passwords with bcrypt  
✅ Use callbacks for customization  

