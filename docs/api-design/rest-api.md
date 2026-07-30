---
sidebar_position: 1
title: REST API Design
---

# REST API Design

Design clean, scalable APIs.

## REST Principles

REST = Representational State Transfer

- **Resources**: Entities in your app (posts, users, comments)
- **HTTP Methods**: CRUD operations
- **Status Codes**: Response meanings
- **Stateless**: Each request is independent

## Endpoint Structure

```
GET    /api/posts              # List all posts
POST   /api/posts              # Create new post
GET    /api/posts/:id          # Get specific post
PUT    /api/posts/:id          # Update post
PATCH  /api/posts/:id          # Partial update
DELETE /api/posts/:id          # Delete post

# Nested resources
GET    /api/posts/:id/comments # Post's comments
POST   /api/posts/:id/comments # Add comment to post
```

## HTTP Methods

| Method | Purpose | Safe | Idempotent |
|--------|---------|------|-----------|
| GET | Retrieve | Yes | Yes |
| POST | Create | No | No |
| PUT | Replace entire | No | Yes |
| PATCH | Partial update | No | No |
| DELETE | Delete | No | Yes |

## Status Codes

```
200 OK              # Success
201 Created         # Resource created
204 No Content      # Success, no response body
400 Bad Request     # Invalid input
401 Unauthorized    # Not authenticated
403 Forbidden       # No permission
404 Not Found       # Resource not found
409 Conflict        # Conflict (duplicate email)
429 Too Many Requests
500 Server Error
503 Service Unavailable
```

## Response Format

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Post Title",
    "content": "Content"
  },
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100
  }
}
```

Error response:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid email format",
    "details": [
      {
        "field": "email",
        "message": "Must be valid email"
      }
    ]
  }
}
```

## Filtering & Sorting

```
GET /api/posts?status=published&sort=-created_at&page=1&limit=20
```

Implementation:
```typescript
export async function GET(request: Request) {
  const url = new URL(request.url);
  const status = url.searchParams.get('status');
  const sort = url.searchParams.get('sort') || '-created_at';
  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = parseInt(url.searchParams.get('limit') || '20');
  
  let query = 'SELECT * FROM posts WHERE 1=1';
  const params: any[] = [];
  
  if (status) {
    query += ' AND status = $' + (params.length + 1);
    params.push(status);
  }
  
  // Handle sort
  const [sortField, sortOrder] = sort.startsWith('-') 
    ? [sort.slice(1), 'DESC'] 
    : [sort, 'ASC'];
  query += ` ORDER BY ${sortField} ${sortOrder}`;
  
  // Handle pagination
  const offset = (page - 1) * limit;
  query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
  params.push(limit, offset);
  
  const posts = await db.query(query, params);
  return Response.json(posts.rows);
}
```

## Versioning

```
GET /api/v1/posts    # Version 1
GET /api/v2/posts    # Version 2
```

Or use headers:
```
GET /api/posts
Accept: application/vnd.example.v2+json
```

## Documentation with Swagger/OpenAPI

```typescript
/**
 * @swagger
 * /api/posts:
 *   get:
 *     summary: Get all posts
 *     parameters:
 *       - name: status
 *         in: query
 *         type: string
 *     responses:
 *       200:
 *         description: List of posts
 */
```

## Key Principles

✅ Use HTTP methods correctly  
✅ Use consistent URL structure  
✅ Return appropriate status codes  
✅ Document endpoints  
✅ Version your API  
✅ Validate all inputs  

## Next Steps

Learn [File Uploads](../file-uploads/basics).
