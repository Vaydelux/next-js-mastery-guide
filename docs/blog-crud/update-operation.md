---
sidebar_position: 7
title: Update Operation (PUT)
---

# 📝 Update Operation - Editing Posts

The Update operation allows users to modify existing posts.

## SQL Query

```sql
UPDATE posts
SET title = $1, content = $2, excerpt = $3, updated_at = CURRENT_TIMESTAMP
WHERE id = $4 AND user_id = $5
RETURNING *;
```

## Key Concepts

- **Authorization**: Only post author can edit
- **Validation**: Same as create operation
- **Timestamps**: Update the `updated_at` field
- **Slug**: Keep slug unchanged to preserve URLs

## Coming Soon

Full implementation with edit forms and API routes!
