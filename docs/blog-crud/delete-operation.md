---
sidebar_position: 8
title: Delete Operation (DELETE)
---

# 🗑️ Delete Operation - Removing Posts

The Delete operation allows users to remove posts.

## SQL Query

```sql
DELETE FROM posts
WHERE id = $1 AND user_id = $2
RETURNING id;
```

## Key Concepts

- **Authorization**: Only post author can delete
- **Cascade**: Comments are automatically deleted (ON DELETE CASCADE)
- **Confirmation**: Always confirm before deleting
- **Soft Delete**: Optional: mark as deleted instead of removing

## Coming Soon

Full implementation with delete confirmation!
