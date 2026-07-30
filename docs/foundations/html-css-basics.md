---
sidebar_position: 1
title: HTML & CSS Basics
description: Learn the foundation of web development with HTML and CSS
---

import Quiz from '../../src/components/Quiz';

# 🏗️ HTML & CSS Basics

HTML (HyperText Markup Language) and CSS (Cascading Style Sheets) are the building blocks of every website. Let's understand them before moving to JavaScript.

## What is HTML?

HTML is a **markup language** that structures content on the web. Think of it as the skeleton of a webpage.

### Basic HTML Structure

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My First Website</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <header>
        <h1>Welcome to My Blog</h1>
        <nav>
            <ul>
                <li><a href="/">Home</a></li>
                <li><a href="/about">About</a></li>
            </ul>
        </nav>
    </header>
    
    <main>
        <article>
            <h2>My First Post</h2>
            <p>This is the content of my first blog post.</p>
        </article>
    </main>
    
    <footer>
        <p>&copy; 2024 My Blog</p>
    </footer>
</body>
</html>
```

### Key HTML Elements

| Element | Purpose | Example |
|---------|---------|---------|
| `<h1>` to `<h6>` | Headings (h1 largest, h6 smallest) | `<h1>Main Title</h1>` |
| `<p>` | Paragraph | `<p>Some text</p>` |
| `<a>` | Hyperlink | `<a href="/page">Link</a>` |
| `<img>` | Image | `<img src="photo.jpg" alt="description">` |
| `<div>` | Container/wrapper | `<div class="container"></div>` |
| `<button>` | Clickable button | `<button>Click me</button>` |
| `<form>` | Form for user input | `<form><input type="text"></form>` |
| `<input>` | Input field | `<input type="email">` |
| `<ul>`, `<li>` | Unordered list | `<ul><li>Item 1</li></ul>` |

## What is CSS?

CSS is used to **style and layout** web pages. It controls colors, fonts, spacing, and positioning.

### Applying CSS

There are 3 ways to apply CSS:

#### 1. Inline CSS
```html
<p style="color: blue; font-size: 18px;">Styled paragraph</p>
```

#### 2. Internal CSS (in head tag)
```html
<head>
    <style>
        p {
            color: blue;
            font-size: 18px;
        }
    </style>
</head>
```

#### 3. External CSS (recommended)
```html
<!-- In HTML file -->
<link rel="stylesheet" href="styles.css">

/* In styles.css file */
p {
    color: blue;
    font-size: 18px;
}
```

### CSS Selectors

```css
/* Element selector - targets all <p> elements */
p {
    color: black;
}

/* Class selector - targets elements with class="highlight" */
.highlight {
    background-color: yellow;
}

/* ID selector - targets element with id="header" */
#header {
    background-color: navy;
}

/* Combining selectors */
p.highlight {
    font-weight: bold;
}

/* Descendant selector */
header p {
    color: white;
}
```

### Box Model

Every element has a box model consisting of:

```
┌─────────────────────────────────────┐
│           Margin (space outside)    │
│  ┌────────────────────────────────┐ │
│  │  Border (edge of element)      │ │
│  │  ┌──────────────────────────┐  │ │
│  │  │  Padding (space inside)  │  │ │
│  │  │  ┌────────────────────┐  │  │ │
│  │  │  │  Content (text)    │  │  │ │
│  │  │  └────────────────────┘  │  │ │
│  │  └──────────────────────────┘  │ │
│  └────────────────────────────────┘ │
└─────────────────────────────────────┘
```

```css
.box {
    /* Padding: space inside the border */
    padding: 20px;
    
    /* Border: the edge */
    border: 2px solid black;
    
    /* Margin: space outside the border */
    margin: 10px;
}
```

### Flexbox - Modern Layout

Flexbox is the modern way to arrange items horizontally or vertically:

```css
.container {
    display: flex;
    justify-content: space-between;  /* Horizontal alignment */
    align-items: center;              /* Vertical alignment */
    gap: 10px;                        /* Space between items */
    flex-direction: row;              /* row (default) or column */
}

.item {
    flex: 1;  /* Take equal space */
}
```

HTML example:
```html
<div class="container">
    <div class="item">Item 1</div>
    <div class="item">Item 2</div>
    <div class="item">Item 3</div>
</div>
```

### Responsive Design

Make your site work on all devices:

```css
/* Desktop (default) */
.container {
    font-size: 16px;
    width: 1200px;
}

/* Tablets */
@media (max-width: 768px) {
    .container {
        width: 100%;
        font-size: 14px;
    }
}

/* Mobile phones */
@media (max-width: 480px) {
    .container {
        padding: 10px;
        font-size: 12px;
    }
}
```

## Common CSS Properties

```css
/* Text */
color: blue;                    /* Text color */
font-size: 16px;               /* Text size */
font-weight: bold;             /* Bold text */
text-align: center;            /* Align text */
line-height: 1.6;              /* Space between lines */

/* Colors */
background-color: #f0f0f0;     /* Background color */
background-image: url('bg.jpg');
opacity: 0.8;                  /* Transparency (0-1) */

/* Spacing */
margin: 10px;                  /* Space outside */
padding: 10px;                 /* Space inside */
gap: 15px;                     /* Space in flex/grid */

/* Sizing */
width: 100%;                   /* Full width */
height: 200px;
min-width: 300px;
max-width: 1200px;

/* Border & Shadow */
border: 1px solid #ccc;
border-radius: 8px;            /* Rounded corners */
box-shadow: 0 2px 4px rgba(0,0,0,0.1);

/* Position & Display */
display: block;                /* Block, inline, flex, grid */
position: relative;            /* relative, absolute, fixed */
z-index: 10;                   /* Stacking order */
```

## Practice: Build a Simple Blog Card

HTML:
```html
<div class="card">
    <h3>Blog Post Title</h3>
    <p>Posted on January 15, 2024</p>
    <p>This is a preview of the blog post...</p>
    <button>Read More</button>
</div>
```

CSS:
```css
.card {
    border: 1px solid #ddd;
    border-radius: 8px;
    padding: 20px;
    margin: 10px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    max-width: 400px;
}

.card h3 {
    margin: 0 0 10px 0;
    color: #333;
}

.card p {
    color: #666;
    font-size: 14px;
    margin: 5px 0;
}

.card button {
    background-color: #007bff;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 4px;
    cursor: pointer;
    margin-top: 10px;
}

.card button:hover {
    background-color: #0056b3;
}
```

## Quiz: HTML & CSS Basics

<Quiz
  question="What does HTML stand for?"
  options={[
    "Hyper Text Markup Language",
    "Home Tool Markup Language",
    "Hyperlinks and Text Markup Language",
    "High Tech Modern Language"
  ]}
  correctAnswer={0}
  explanation="HTML = HyperText Markup Language. It's the standard markup language for creating web pages."
/>

<Quiz
  question="Which CSS property controls the space OUTSIDE an element's border?"
  options={[
    "padding",
    "margin",
    "border",
    "gap"
  ]}
  correctAnswer={1}
  explanation="margin creates space outside the border. padding creates space inside the border. Remember: Margin = Outside, Padding = Inside"
/>

<Quiz
  question="What does 'display: flex' do?"
  options={[
    "Makes text flexible in size",
    "Enables flexible box layout for arranging items",
    "Makes elements flexible to resize",
    "Allows elements to show/hide flexibility"
  ]}
  correctAnswer={1}
  explanation="display: flex enables Flexbox, a modern CSS layout system for arranging items horizontally or vertically with great control over alignment and spacing."
/>

## Key Takeaways

✅ HTML provides **structure** with semantic elements  
✅ CSS provides **styling** with selectors and properties  
✅ Flexbox is the modern layout system  
✅ Responsive design makes sites work on all devices  
✅ Box model (margin, border, padding, content) is fundamental  

## Advanced HTML Forms

Forms are crucial for collecting user data. Here's a comprehensive guide:

```html
<form action="/api/submit" method="POST">
    <!-- Text input -->
    <label for="name">Name:</label>
    <input type="text" id="name" name="name" required placeholder="Enter your name">
    
    <!-- Email input with validation -->
    <label for="email">Email:</label>
    <input type="email" id="email" name="email" required>
    
    <!-- Password input -->
    <label for="password">Password:</label>
    <input type="password" id="password" name="password" minlength="8" required>
    
    <!-- Number input -->
    <label for="age">Age:</label>
    <input type="number" id="age" name="age" min="18" max="120">
    
    <!-- Date input -->
    <label for="birthday">Birthday:</label>
    <input type="date" id="birthday" name="birthday">
    
    <!-- Text area -->
    <label for="bio">Bio:</label>
    <textarea id="bio" name="bio" rows="4" cols="50" maxlength="500"></textarea>
    
    <!-- Select dropdown -->
    <label for="country">Country:</label>
    <select id="country" name="country">
        <option value="">-- Select --</option>
        <option value="us">United States</option>
        <option value="uk">United Kingdom</option>
        <option value="ca">Canada</option>
    </select>
    
    <!-- Radio buttons (single choice) -->
    <p>Gender:</p>
    <input type="radio" id="male" name="gender" value="male">
    <label for="male">Male</label>
    <input type="radio" id="female" name="gender" value="female">
    <label for="female">Female</label>
    
    <!-- Checkboxes (multiple choices) -->
    <p>Interests:</p>
    <input type="checkbox" id="tech" name="interests" value="technology">
    <label for="tech">Technology</label>
    <input type="checkbox" id="sports" name="interests" value="sports">
    <label for="sports">Sports</label>
    
    <!-- Submit button -->
    <button type="submit">Submit Form</button>
    <button type="reset">Clear Form</button>
</form>
```

### Form Validation

HTML5 provides built-in validation:

```html
<!-- Required field -->
<input type="text" required>

<!-- Email format validation -->
<input type="email">

<!-- Number range -->
<input type="number" min="0" max="100">

<!-- Text length -->
<input type="text" minlength="3" maxlength="50">

<!-- Pattern matching -->
<input type="text" pattern="[A-Z]{3}-[0-9]{3}" placeholder="ABC-123">

<!-- File upload -->
<input type="file" accept=".jpg,.png" multiple>
```

## Advanced CSS Layouts

### CSS Grid

Grid is powerful for 2D layouts:

```css
.grid-container {
    display: grid;
    grid-template-columns: 1fr 2fr 1fr;  /* 3 columns: 1:2:1 ratio */
    grid-template-rows: auto 1fr auto;   /* 3 rows */
    gap: 20px;
    min-height: 100vh;
}

.header {
    grid-column: 1 / -1;  /* Span all columns */
}

.sidebar {
    grid-row: 2;
    grid-column: 1;
}

.main-content {
    grid-row: 2;
    grid-column: 2;
}

.footer {
    grid-column: 1 / -1;
}
```

HTML:
```html
<div class="grid-container">
    <header class="header">Header</header>
    <aside class="sidebar">Sidebar</aside>
    <main class="main-content">Main Content</main>
    <footer class="footer">Footer</footer>
</div>
```

### Positioning

Different ways to position elements:

```css
/* Static (default) */
.static {
    position: static;
}

/* Relative to normal position */
.relative {
    position: relative;
    top: 10px;
    left: 20px;
}

/* Absolute - relative to nearest positioned parent */
.container {
    position: relative;
}

.absolute-child {
    position: absolute;
    top: 0;
    right: 0;
}

/* Fixed - relative to viewport */
.fixed-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 100;
}

/* Sticky - hybrid of relative and fixed */
.sticky-sidebar {
    position: sticky;
    top: 20px;
}
```

## CSS Transitions & Animations

Make your UI come alive:

```css
/* Smooth transitions */
.button {
    background-color: blue;
    color: white;
    transition: all 0.3s ease;
}

.button:hover {
    background-color: darkblue;
    transform: scale(1.05);
}

/* Keyframe animation */
@keyframes slideIn {
    0% {
        opacity: 0;
        transform: translateX(-100px);
    }
    50% {
        opacity: 0.5;
    }
    100% {
        opacity: 1;
        transform: translateX(0);
    }
}

.animated-element {
    animation: slideIn 0.5s ease-out;
}

/* Continuous animation */
@keyframes spin {
    from {
        transform: rotate(0deg);
    }
    to {
        transform: rotate(360deg);
    }
}

.spinner {
    animation: spin 2s linear infinite;
}
```

## Semantic HTML

Use semantic HTML for better accessibility and SEO:

```html
<!-- Bad - using divs everywhere -->
<div class="header">
    <div class="nav">Home About Contact</div>
</div>

<!-- Good - semantic elements -->
<header>
    <nav>
        <a href="/">Home</a>
        <a href="/about">About</a>
        <a href="/contact">Contact</a>
    </nav>
</header>

<!-- Semantic structure -->
<header>Header content</header>
<nav>Navigation links</nav>
<main>
    <article>Article content</article>
    <aside>Sidebar</aside>
</main>
<footer>Footer content</footer>

<!-- Important semantic elements -->
<section>    <!-- Thematic grouping -->
<article>    <!-- Self-contained content -->
<header>     <!-- Introductory content -->
<footer>     <!-- End content -->
<nav>        <!-- Navigation links -->
<aside>      <!-- Side content -->
<figure>     <!-- Self-contained illustration/diagram -->
<figcaption> <!-- Caption for figure -->
<time>       <!-- Date/time -->
```

## CSS Variables (Custom Properties)

Reuse colors and values:

```css
:root {
    /* Define variables */
    --primary-color: #007bff;
    --secondary-color: #6c757d;
    --spacing-unit: 8px;
    --border-radius: 4px;
    --shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.button {
    background-color: var(--primary-color);
    padding: var(--spacing-unit) calc(var(--spacing-unit) * 2);
    border-radius: var(--border-radius);
    box-shadow: var(--shadow);
}

/* Override variables for dark mode */
@media (prefers-color-scheme: dark) {
    :root {
        --primary-color: #0d6efd;
        --secondary-color: #adb5bd;
    }
}
```

## Accessibility Best Practices

Make your site accessible to everyone:

```html
<!-- Always use alt text for images -->
<img src="logo.png" alt="Company Logo">

<!-- Use semantic labels for forms -->
<label for="email">Email Address:</label>
<input id="email" type="email">

<!-- Use proper heading hierarchy -->
<h1>Main Title</h1>      <!-- Only one h1 per page -->
<h2>Section Title</h2>
<h3>Subsection Title</h3>

<!-- Use role attributes when needed -->
<div role="alert">Important message</div>

<!-- Color contrast - WCAG AA standard -->
<style>
    body {
        color: #333;           /* Dark text */
        background-color: #fff; /* Light background */
        /* Contrast ratio: 12.6:1 (exceeds 4.5:1 requirement) */
    }
</style>
```

## Performance Tips

Make your HTML/CSS load fast:

1. **Minimize CSS files** - Remove unused styles
2. **Use CSS classes** - More efficient than inline styles
3. **Leverage browser caching** - Set cache headers
4. **Optimize images** - Use appropriate formats and sizes
5. **Minimize requests** - Combine files when possible
6. **Use CSS compression** - Remove whitespace

```css
/* Good - combines related properties */
.button {
    padding: 10px 20px;
    margin: 5px;
    border: none;
    border-radius: 4px;
    background-color: #007bff;
    color: white;
}

/* Avoid - redundant selectors */
.container .box {
    width: 100%;
}
.container .box .title {
    font-size: 20px;
}
```

## Common HTML & CSS Mistakes

### Mistake 1: Not Using Semantic HTML
```html
<!-- Bad -->
<div class="header"></div>
<div class="main"></div>

<!-- Good -->
<header></header>
<main></main>
```

### Mistake 2: Inline Styles Everywhere
```html
<!-- Bad -->
<p style="color: red; font-size: 16px;">Text</p>

<!-- Good -->
<p class="error-text">Text</p>
```

### Mistake 3: Not Using CSS Classes
```css
/* Bad - too specific, hard to reuse */
#myForm form input[type="text"] {
    padding: 10px;
}

/* Good - reusable class */
.input-field {
    padding: 10px;
}
```

### Mistake 4: Ignoring Mobile Responsiveness
```css
/* Bad - only desktop */
body {
    width: 1200px;
}

/* Good - responsive */
body {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
}

@media (max-width: 768px) {
    body {
        padding: 10px;
    }
}
```

## Real-World Example: Professional Blog Page

Complete HTML:
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tech Blog - Stay Updated</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <header class="header">
        <div class="container">
            <h1>Tech Blog</h1>
            <nav class="nav">
                <a href="/">Home</a>
                <a href="/blog">Blog</a>
                <a href="/about">About</a>
                <a href="/contact">Contact</a>
            </nav>
        </div>
    </header>

    <main>
        <article class="blog-post">
            <header>
                <h2>Getting Started with Web Development</h2>
                <time datetime="2024-01-15">January 15, 2024</time>
                <span class="author">By Alice Johnson</span>
            </header>
            <img src="hero.jpg" alt="Web development workspace">
            <p>Introduction to web development...</p>
        </article>

        <section class="comments">
            <h3>Comments</h3>
            <form class="comment-form">
                <textarea placeholder="Leave a comment..." required></textarea>
                <button type="submit">Post Comment</button>
            </form>
        </section>
    </main>

    <footer>
        <p>&copy; 2024 Tech Blog. All rights reserved.</p>
    </footer>
</body>
</html>
```

Complete CSS:
```css
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

:root {
    --primary: #007bff;
    --dark: #333;
    --light: #f8f9fa;
    --border: #ddd;
}

body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    line-height: 1.6;
    color: var(--dark);
    background-color: var(--light);
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
}

.header {
    background-color: white;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    position: sticky;
    top: 0;
    z-index: 100;
}

.header h1 {
    font-size: 28px;
    margin-bottom: 10px;
}

.nav {
    display: flex;
    gap: 20px;
}

.nav a {
    text-decoration: none;
    color: var(--dark);
    transition: color 0.3s;
}

.nav a:hover {
    color: var(--primary);
}

.blog-post {
    background-color: white;
    padding: 30px;
    margin: 30px auto;
    max-width: 800px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.blog-post img {
    width: 100%;
    max-width: 700px;
    height: auto;
    margin: 20px 0;
    border-radius: 8px;
}

.comment-form {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.comment-form textarea {
    padding: 10px;
    border: 1px solid var(--border);
    border-radius: 4px;
    font-family: inherit;
}

footer {
    background-color: var(--dark);
    color: white;
    text-align: center;
    padding: 20px;
    margin-top: 40px;
}
```

## Challenge Questions

1. What are 3 reasons to use semantic HTML?
2. Build a responsive 2-column layout that stacks on mobile
3. Create a navigation bar that stays at the top as you scroll
4. Design a form with validation using HTML5 attributes

## Key Takeaways

✅ HTML provides structure with semantic elements  
✅ CSS provides styling with selectors and properties  
✅ Flexbox and Grid are modern layout systems  
✅ Responsive design uses media queries  
✅ Accessibility is not optional - it's essential  
✅ Performance matters - optimize your code  
✅ Semantic HTML improves SEO and accessibility  

## Next Steps

Now that you understand HTML and CSS thoroughly, let's learn [JavaScript Essentials](./javascript-essentials) to add interactivity to your websites!
