---
sidebar_position: 1
title: File Upload & Image Handling
---

# File Upload & Image Handling

Handle file uploads securely and efficiently.

## Client-Side Upload

```typescript
// app/components/ImageUpload.tsx
'use client';
import { useState } from 'react';

export function ImageUpload() {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    setUploading(true);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      
      const data = await res.json();
      console.log('Upload complete:', data.url);
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleUpload}>
      <input 
        type="file" 
        name="file" 
        onChange={handleFileChange}
        accept="image/*"
      />
      {preview && <img src={preview} alt="Preview" width="200" />}
      <button type="submit" disabled={uploading}>
        {uploading ? 'Uploading...' : 'Upload'}
      </button>
    </form>
  );
}
```

## Server-Side Upload

```typescript
// app/api/upload/route.ts
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { v4 as uuid } from 'uuid';

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get('file') as File;
  
  if (!file) {
    return Response.json({ error: 'No file' }, { status: 400 });
  }
  
  // Validate file type
  if (!file.type.startsWith('image/')) {
    return Response.json({ error: 'Must be image' }, { status: 400 });
  }
  
  // Validate file size (5MB max)
  if (file.size > 5 * 1024 * 1024) {
    return Response.json({ error: 'File too large' }, { status: 400 });
  }
  
  // Save file
  const bytes = await file.arrayBuffer();
  const filename = `${uuid()}-${file.name}`;
  const filepath = join(process.cwd(), 'public/uploads', filename);
  
  await mkdir('public/uploads', { recursive: true });
  await writeFile(filepath, Buffer.from(bytes));
  
  return Response.json({
    url: `/uploads/${filename}`,
    filename,
    size: file.size
  });
}
```

## Image Optimization

```typescript
// Optimize with Next.js Image
import Image from 'next/image';

export function PostImage({ src, alt }: {src: string; alt: string}) {
  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={400}
      priority={false}
      sizes="(max-width: 768px) 100vw, 50vw"
      style={{ width: '100%', height: 'auto' }}
    />
  );
}
```

## Best Practices

- Validate file type and size
- Generate unique filenames
- Scan for viruses
- Use CDN for delivery
- Optimize images
- Set proper cache headers

## Next Steps

Learn [Security](../security/security-guide) for comprehensive protection.
