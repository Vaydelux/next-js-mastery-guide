---
sidebar_position: 3
title: npm & pnpm Basics
---

# npm & pnpm Package Managers

## What is npm?

npm manages JavaScript packages. Think of it like an app store for code.

## Install a Package

```bash
# With npm
npm install express

# With pnpm (faster)
pnpm add express
```

## package.json

Records your project's dependencies:

```json
{
  "name": "my-blog",
  "version": "1.0.0",
  "dependencies": {
    "express": "^4.18.0",
    "pg": "^8.11.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0"
  }
}
```

## Common Commands

```bash
pnpm install          # Install all dependencies
pnpm add package-name # Add a new package
pnpm remove package   # Remove a package
pnpm list             # List installed packages
```

## Global vs Local

```bash
# Local (in current project)
pnpm add express

# Global (computer-wide)
pnpm add -g nodemon
```

## Semantic Versioning

```
^4.18.0  → 4.18.0 to <5.0.0 (minor updates OK)
~4.18.0  → 4.18.0 to <4.19.0 (patch updates OK)
4.18.0   → Exactly 4.18.0
```

## Next Steps

Learn [Modules & Exports](./modules-and-exports)
