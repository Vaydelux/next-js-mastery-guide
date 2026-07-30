---
sidebar_position: 2
title: Setting Up Node.js
---

# ⚙️ Setting Up Node.js

Let's install Node.js and get your environment ready for development!

## Installation

### macOS
```bash
# Using Homebrew (recommended)
brew install node

# Or download from https://nodejs.org/
```

### Windows
1. Visit [nodejs.org](https://nodejs.org/)
2. Download the LTS (Long Term Support) version
3. Run the installer and follow the steps

### Linux
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nodejs npm

# Or using NVM (recommended for version management)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install node
```

## Verify Installation

```bash
# Check Node version (should be 18+)
node --version
# v18.16.0

# Check npm version
npm --version
# 9.6.2
```

## Your First Node.js Program

Create a file called `hello.js`:

```javascript
console.log("Hello from Node.js!");

const message = "Node.js is awesome!";
console.log(message);
```

Run it:
```bash
node hello.js
# Output:
# Hello from Node.js!
# Node.js is awesome!
```

## Package Managers: npm vs pnpm

### npm (Node Package Manager)
- Installed with Node.js
- Default package manager
- Stores dependencies in `node_modules`

### pnpm (Preferred)
- Faster and more efficient
- Better dependency management
- Recommended for modern projects

Install pnpm:
```bash
npm install -g pnpm
pnpm --version
```

## Project Setup

Create a new project:

```bash
# Create directory
mkdir my-app
cd my-app

# Initialize project
npm init -y
# or
pnpm init -y
```

This creates a `package.json` file containing project metadata.

## Next: Learn npm Basics

Ready to install dependencies and manage packages? Check out [npm & pnpm Basics](./npm-pnpm-basics)!
