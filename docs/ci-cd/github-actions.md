---
sidebar_position: 1
title: CI/CD with GitHub Actions
---

# CI/CD with GitHub Actions

Automate testing and deployment.

## Basic Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    
    steps:
      - uses: actions/checkout@v3
      
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'
      
      - run: pnpm install
      
      - run: pnpm lint
      
      - run: pnpm test
      
      - run: pnpm build

  deploy:
    runs-on: ubuntu-latest
    needs: test
    
    steps:
      - uses: actions/checkout@v3
      
      - uses: vercel/action@main
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

## Testing Job

```yaml
test:
  runs-on: ubuntu-latest
  
  steps:
    - uses: actions/checkout@v3
    
    - uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'pnpm'
    
    - run: pnpm install
    
    - run: pnpm test:unit
    
    - run: pnpm test:integration
    
    - run: pnpm test:e2e
    
    - name: Upload coverage
      uses: codecov/codecov-action@v3
```

## Key Takeaways

✅ Automate testing on every push  
✅ Run tests before deployment  
✅ Deploy to production automatically  
✅ Track test coverage  

