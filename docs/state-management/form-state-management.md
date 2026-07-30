---
sidebar_position: 3
title: Form State Management Patterns
description: Handle complex form state with Zustand, Server Actions, and React Hook Form
---

# Form State Management Patterns

Combine Zustand, Server Actions, and React Hook Form for scalable form state management.

## Simple Form with Server Action

For most forms, Server Actions alone are sufficient:

```typescript
// app/actions.ts
'use server';
import { contactSchema } from '@/lib/schemas';

export async function submitContactAction(
  _prevState: any,
  formData: FormData
) {
  const rawData = Object.fromEntries(formData);
  
  const result = contactSchema.safeParse(rawData);
  if (!result.success) {
    return {
      success: false,
      errors: result.error.flatten().fieldErrors,
    };
  }

  // Send email
  await sendEmail(result.data);

  return {
    success: true,
    message: 'Thank you! We received your message.',
  };
}
```

```typescript
// app/contact/page.tsx
'use client';
import { useActionState } from 'react';
import { submitContactAction } from '@/app/actions';

export default function ContactForm() {
  const [state, formAction] = useActionState(submitContactAction, {
    success: false,
    errors: {},
  });

  return (
    <form action={formAction}>
      <input name="email" type="email" required />
      {state.errors?.email && <span>{state.errors.email[0]}</span>}

      <textarea name="message" required />
      {state.errors?.message && <span>{state.errors.message[0]}</span>}

      <button type="submit">Send</button>
      {state.message && <p>{state.message}</p>}
    </form>
  );
}
```

## Multi-Step Form with Client State

Use Zustand to track form progress across steps:

```typescript
// lib/stores/form-store.ts
import { create } from 'zustand';

interface FormStep1 {
  firstName: string;
  lastName: string;
  email: string;
}

interface FormStep2 {
  address: string;
  city: string;
  state: string;
  zipCode: string;
}

interface FormStore {
  step: 1 | 2 | 3;
  step1Data: FormStep1;
  step2Data: FormStep2;
  setStep1: (data: FormStep1) => void;
  setStep2: (data: FormStep2) => void;
  nextStep: () => void;
  prevStep: () => void;
}

export const useFormStore = create<FormStore>((set) => ({
  step: 1,
  step1Data: { firstName: '', lastName: '', email: '' },
  step2Data: { address: '', city: '', state: '', zipCode: '' },

  setStep1: (data) => set({ step1Data: data }),
  setStep2: (data) => set({ step2Data: data }),

  nextStep: () => set((state) => ({
    step: (state.step + 1) as 1 | 2 | 3,
  })),

  prevStep: () => set((state) => ({
    step: Math.max(1, state.step - 1) as 1 | 2 | 3,
  })),
}));
```

```typescript
// app/signup/page.tsx - Coordinator
'use client';
import { useFormStore } from '@/lib/stores/form-store';
import Step1 from '@/components/signup-step1';
import Step2 from '@/components/signup-step2';
import Step3 from '@/components/signup-step3';

export default function SignupWizard() {
  const { step } = useFormStore();

  return (
    <div>
      {step === 1 && <Step1 />}
      {step === 2 && <Step2 />}
      {step === 3 && <Step3 />}
    </div>
  );
}
```

```typescript
// components/signup-step1.tsx
'use client';
import { useFormStore } from '@/lib/stores/form-store';

export default function Step1() {
  const { step1Data, setStep1, nextStep } = useFormStore();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setStep1({
      firstName: formData.get('firstName') as string,
      lastName: formData.get('lastName') as string,
      email: formData.get('email') as string,
    });
    nextStep();
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        name="firstName"
        defaultValue={step1Data.firstName}
        required
      />
      <input
        name="lastName"
        defaultValue={step1Data.lastName}
        required
      />
      <input
        name="email"
        type="email"
        defaultValue={step1Data.email}
        required
      />
      <button type="submit">Next</button>
    </form>
  );
}
```

## Complex Form with React Hook Form + Zustand

For forms with many fields and custom validation:

```typescript
// lib/stores/checkout-store.ts
import { create } from 'zustand';

interface CheckoutStore {
  // Cart state
  items: CartItem[];
  total: number;

  // Form state
  shippingData: ShippingData | null;
  billingData: BillingData | null;
  paymentMethod: string;

  // UI state
  isLoading: boolean;
  errors: Record<string, string>;

  // Actions
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  setShippingData: (data: ShippingData) => void;
  setBillingData: (data: BillingData) => void;
  setPaymentMethod: (method: string) => void;
  submitCheckout: () => Promise<void>;
}

export const useCheckoutStore = create<CheckoutStore>((set, get) => ({
  items: [],
  total: 0,
  shippingData: null,
  billingData: null,
  paymentMethod: '',
  isLoading: false,
  errors: {},

  addItem: (item) => set((state) => ({
    items: [...state.items, item],
    total: state.total + item.price * item.quantity,
  })),

  removeItem: (itemId) => set((state) => {
    const item = state.items.find(i => i.id === itemId);
    return {
      items: state.items.filter(i => i.id !== itemId),
      total: item ? state.total - (item.price * item.quantity) : state.total,
    };
  }),

  setShippingData: (data) => set({ shippingData: data }),
  setBillingData: (data) => set({ billingData: data }),
  setPaymentMethod: (method) => set({ paymentMethod: method }),

  submitCheckout: async () => {
    set({ isLoading: true, errors: {} });

    try {
      const state = get();
      
      if (!state.shippingData) {
        throw new Error('Shipping address required');
      }

      const response = await fetch('/api/checkout', {
        method: 'POST',
        body: JSON.stringify({
          items: state.items,
          shipping: state.shippingData,
          billing: state.billingData,
          paymentMethod: state.paymentMethod,
        }),
      });

      if (!response.ok) {
        throw new Error('Checkout failed');
      }

      const result = await response.json();
      set({ isLoading: false });
      return result;
    } catch (error) {
      set({
        isLoading: false,
        errors: { checkout: error instanceof Error ? error.message : 'Unknown error' },
      });
      throw error;
    }
  },
}));
```

```typescript
// components/checkout-form.tsx
'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { checkoutSchema } from '@/lib/schemas';
import { useCheckoutStore } from '@/lib/stores/checkout-store';

export default function CheckoutForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
  });

  const { submitCheckout, isLoading } = useCheckoutStore();

  const onSubmit = async (data) => {
    try {
      await submitCheckout();
    } catch (error) {
      console.error('Checkout failed:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('email')} />
      {errors.email && <span>{errors.email.message}</span>}

      {/* More fields */}

      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Processing...' : 'Complete Checkout'}
      </button>
    </form>
  );
}
```

## Key Takeaways

✅ Simple forms: Use Server Actions + useActionState  
✅ Multi-step forms: Zustand to persist data across steps  
✅ Complex forms: Combine React Hook Form + Zustand  
✅ Always validate on server (never trust client)  
✅ Use Zustand for UI state, not server truth  

