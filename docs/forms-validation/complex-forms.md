---
sidebar_position: 3
title: Complex Forms & File Uploads
description: Multi-step forms, dynamic fields, and file handling
---

# Complex Forms & File Uploads

Handle advanced form patterns: multi-step flows, dynamic fields, array inputs, and file uploads.

## Multi-Step Forms

```typescript
// app/wizard/page.tsx
'use client';
import { useState } from 'react';

const steps = ['Personal', 'Address', 'Preferences', 'Review'];

export default function WizardForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    street: '',
    city: '',
    preferences: [],
  });

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Submit on final step
    if (currentStep === steps.length - 1) {
      const response = await fetch('/api/submit-wizard', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      const result = await response.json();
      console.log('Submitted:', result);
    } else {
      handleNext();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="progress">
        {steps.map((step, i) => (
          <div key={i} className={i <= currentStep ? 'active' : ''}>
            {step}
          </div>
        ))}
      </div>

      {currentStep === 0 && (
        <div>
          <input
            placeholder="Name"
            value={formData.name}
            onChange={(e) =>
              setFormData({ ...formData, name: e.target.value })
            }
          />
        </div>
      )}

      {currentStep === 1 && (
        <div>
          <input placeholder="Street" />
          <input placeholder="City" />
        </div>
      )}

      <div>
        {currentStep > 0 && <button onClick={handleBack}>Back</button>}
        <button type="submit">
          {currentStep === steps.length - 1 ? 'Submit' : 'Next'}
        </button>
      </div>
    </form>
  );
}
```

## Dynamic Array Fields

```typescript
'use client';
import { useFieldArray, useForm } from 'react-hook-form';

export default function DynamicFieldsForm() {
  const { register, control } = useForm({
    defaultValues: {
      contacts: [{ name: '', email: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'contacts',
  });

  return (
    <form>
      {fields.map((field, index) => (
        <div key={field.id}>
          <input {...register(`contacts.${index}.name`)} />
          <input {...register(`contacts.${index}.email`)} />
          
          {fields.length > 1 && (
            <button type="button" onClick={() => remove(index)}>
              Remove
            </button>
          )}
        </div>
      ))}

      <button
        type="button"
        onClick={() => append({ name: '', email: '' })}
      >
        Add Contact
      </button>
    </form>
  );
}
```

## File Upload with Validation

```typescript
// app/upload/page.tsx
'use client';
import { useState } from 'react';
import { uploadFileAction } from '@/app/actions';

export default function FileUploadForm() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    const result = await uploadFileAction(formData);

    if (!result.success) {
      setError(result.error);
    } else {
      // File uploaded successfully
      console.log('Uploaded:', result.url);
    }

    setUploading(false);
  };

  return (
    <div>
      <input
        type="file"
        onChange={handleFileChange}
        disabled={uploading}
        accept=".pdf,.doc,.docx"
      />
      
      {uploading && <p>Uploading...</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
```

### Server Action with Validation
```typescript
// app/actions.ts
'use server';
import { put } from '@vercel/blob';

export async function uploadFileAction(formData: FormData) {
  const file = formData.get('file') as File;

  // Validate file
  if (!file) {
    return { success: false, error: 'No file provided' };
  }

  // Check size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    return { success: false, error: 'File too large (max 5MB)' };
  }

  // Check type
  const allowed = ['application/pdf', 'application/msword'];
  if (!allowed.includes(file.type)) {
    return { success: false, error: 'Invalid file type' };
  }

  try {
    const blob = await put(file.name, file, {
      access: 'private', // Private upload
    });

    // Store in database
    await db.query(
      'INSERT INTO uploads (url, file_name, file_size) VALUES ($1, $2, $3)',
      [blob.url, file.name, file.size]
    );

    return { success: true, url: blob.url };
  } catch (error) {
    return { success: false, error: 'Upload failed' };
  }
}
```

## Key Takeaways

✅ Multi-step forms preserve state across steps  
✅ useFieldArray for dynamic inputs  
✅ Validate files on both client and server  
✅ Store file references in database  
✅ Use private uploads for sensitive files  

