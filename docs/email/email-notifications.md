---
sidebar_position: 1
title: Email & Notifications
---

# Email & Notifications

Send emails and push notifications to users.

## Sending Email

```typescript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendWelcomeEmail(email: string, name: string) {
  await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: email,
    subject: 'Welcome!',
    html: `<h1>Welcome ${name}!</h1>`
  });
}
```

## Key Takeaways

✅ Use email service API  
✅ Create professional templates  
✅ Queue emails asynchronously  
