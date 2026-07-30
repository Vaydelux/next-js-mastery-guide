---
sidebar_position: 1
title: Full-Text Search Implementation
---

# Full-Text Search Implementation

Enable powerful search capabilities.

## PostgreSQL Search

```sql
CREATE INDEX idx_posts_search ON posts 
USING gin(to_tsvector('english', title || ' ' || content));

SELECT * FROM posts 
WHERE to_tsvector('english', title || ' ' || content) 
@@ plainto_tsquery('english', 'python database');
```

## Key Takeaways

✅ Index search vectors  
✅ Use boolean operators  
✅ Rank results by relevance  
