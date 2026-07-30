---
sidebar_position: 2
title: Web Accessibility (a11y)
description: Build accessible applications with semantic HTML and ARIA
---

# Web Accessibility (a11y)

Make your site usable for everyone, including people with disabilities. Accessibility is a requirement, not a feature.

## Semantic HTML - The Foundation

Use correct HTML elements for meaning:

```typescript
// ❌ Bad: div soup
<div>
  <div onClick={handleClick}>Click me</div>
  <div>Navigation</div>
</div>

// ✅ Good: semantic HTML
<nav>
  <button onClick={handleClick}>Click me</button>
</nav>
```

### Common Semantic Elements

```html
<!-- Identify page regions -->
<header>Site header</header>
<nav>Main navigation</nav>
<main>Page content</main>
<aside>Sidebar</aside>
<footer>Site footer</footer>

<!-- Article structure -->
<article>
  <h1>Article title</h1>
  <section>Introduction</section>
  <section>Main content</section>
</article>

<!-- Forms -->
<form>
  <label htmlFor="email">Email</label>
  <input id="email" type="email" required />
</form>

<!-- Lists -->
<ul>
  <li>Item 1</li>
  <li>Item 2</li>
</ul>
```

## ARIA - Accessible Rich Internet Applications

Enhance semantic HTML with ARIA when semantic HTML isn't enough:

### aria-label

Label non-text elements:

```typescript
// ❌ No way to know what this button does
<button onClick={handleClose}>✕</button>

// ✅ Clear what happens
<button onClick={handleClose} aria-label="Close menu">
  ✕
</button>
```

### aria-labelledby

Connect elements to labels:

```typescript
// Connect button to heading
<h2 id="dialog-title">Confirm Delete</h2>
<p id="dialog-desc">This action cannot be undone</p>

<dialog
  aria-labelledby="dialog-title"
  aria-describedby="dialog-desc"
>
  {/* Dialog content */}
</dialog>
```

### aria-live for Dynamic Content

Announce changes to screen readers:

```typescript
'use client';
import { useState } from 'react';

export default function Notification() {
  const [message, setMessage] = useState('');

  const notify = (text: string) => {
    setMessage(text);
  };

  return (
    <>
      {/* Screen readers will announce changes */}
      <div
        aria-live="polite"
        aria-atomic="true"
        role="status"
      >
        {message}
      </div>

      <button onClick={() => notify('Order placed!')}>
        Place Order
      </button>
    </>
  );
}
```

### aria-expanded for Toggle Buttons

Show expanded state:

```typescript
'use client';
import { useState } from 'react';

export default function Accordion() {
  const [open, setOpen] = useState(false);

  return (
    <details>
      <summary
        role="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        Learn More
      </summary>
      {open && <p>Additional information here</p>}
    </details>
  );
}
```

## Keyboard Navigation

All functionality must work via keyboard:

```typescript
// ❌ Bad: only mouse
export default function Modal() {
  return (
    <div
      onClick={() => setOpen(false)}
      style={{ cursor: 'pointer' }}
    >
      Click to close
    </div>
  );
}

// ✅ Good: keyboard + mouse
export default function Modal() {
  const handleDismiss = () => setOpen(false);

  return (
    <div
      role="button"
      onClick={handleDismiss}
      onKeyDown={(e) => {
        if (e.key === 'Escape' || e.key === ' ') {
          handleDismiss();
        }
      }}
      tabIndex={0}
    >
      Press Escape to close
    </div>
  );
}
```

## Focus Management

Help keyboard users navigate:

```typescript
'use client';
import { useRef } from 'react';

export default function Modal() {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const openModal = () => {
    // Focus moves to modal
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    // Return focus to trigger
    triggerRef.current?.focus();
  };

  return (
    <>
      <button ref={triggerRef} onClick={openModal}>
        Open
      </button>

      {open && (
        <div role="dialog" aria-modal="true">
          <p>Modal content</p>
          <button
            ref={closeButtonRef}
            onClick={closeModal}
            autoFocus
          >
            Close
          </button>
        </div>
      )}
    </>
  );
}
```

## Color Contrast

Ensure text is readable:

```typescript
// Check contrast ratios
// WCAG AA: 4.5:1 for normal text, 3:1 for large text
// WCAG AAA: 7:1 for normal text, 4.5:1 for large text

// ❌ Bad: light gray on white
<p style={{ color: '#e0e0e0' }}>Low contrast text</p>

// ✅ Good: dark gray on white
<p style={{ color: '#333333' }}>High contrast text</p>
```

### Use Tools

- WebAIM Contrast Checker: https://webaim.org/resources/contrastchecker/
- Color Oracle: https://colororacle.org/

## Images and Alt Text

Every image needs purpose-driven alt text:

```typescript
// ❌ Bad: no alt text
<img src="/logo.png" />

// ❌ Bad: redundant alt text
<img src="/logo.png" alt="logo" />

// ✅ Good: descriptive alt
<img src="/logo.png" alt="Company name logo" />

// ✅ Good: for decorative images, empty alt
<img src="/divider.png" alt="" />
```

```typescript
// Accessible image gallery
<figure>
  <img
    src="/photo.jpg"
    alt="Team celebrating project launch in office"
  />
  <figcaption>Our team celebrates launching the new product</figcaption>
</figure>
```

## Form Accessibility

```typescript
// ❌ Bad: label not connected
<label>Email</label>
<input type="email" />

// ✅ Good: label connected to input
<label htmlFor="email">Email</label>
<input id="email" type="email" />

// ✅ Good: error messages
<label htmlFor="email">Email</label>
<input
  id="email"
  type="email"
  aria-describedby="email-error"
  required
/>
{error && (
  <span id="email-error" role="alert">
    {error}
  </span>
)}
```

## Screen Reader Testing

Use these free tools:

- **Windows**: NVDA (https://www.nvaccess.org/)
- **Mac**: VoiceOver (built-in, cmd+F5)
- **Browser**: axe DevTools extension
- **Automated**: Playwright with accessibility checks

```bash
# Test with NVDA
# 1. Enable NVDA
# 2. Tab through page
# 3. Verify all content is accessible
```

## Accessibility Checklist

✅ Semantic HTML for all content  
✅ Proper heading hierarchy (h1 → h2 → h3)  
✅ Form labels connected to inputs  
✅ Keyboard navigation works everywhere  
✅ Color contrast ≥ 4.5:1  
✅ Alt text on meaningful images  
✅ Focus indicators visible  
✅ aria-label on icon buttons  
✅ No keyboard traps  
✅ Test with actual screen readers  

## Key Takeaways

✅ Accessibility benefits everyone  
✅ Semantic HTML first, ARIA when needed  
✅ Keyboard navigation mandatory  
✅ Test with real assistive tech  
✅ Make it a team responsibility  

