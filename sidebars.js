/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a set of docs in the sidebar
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */

// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  tutorialSidebar: [
    'intro',
    {
      label: 'Web Fundamentals',
      type: 'category',
      items: [
        'foundations/html-css-basics',
        'foundations/javascript-essentials',
        'foundations/async-programming',
        'foundations/apis-and-http',
      ],
    },
    {
      label: 'Node.js & Backend',
      type: 'category',
      items: [
        'nodejs/what-is-nodejs',
        'nodejs/setting-up-nodejs',
        'nodejs/npm-pnpm-basics',
        'nodejs/modules-and-exports',
        'nodejs/working-with-files',
        'nodejs/node-server-basics',
        'nodejs/environment-variables',
      ],
    },
    {
      label: 'Next.js Fundamentals',
      type: 'category',
      items: [
        'nextjs/what-is-nextjs',
        'nextjs/app-router-intro',
        'nextjs/file-based-routing',
        'nextjs/pages-and-layouts',
        'nextjs/components-in-nextjs',
        'nextjs/styling-approaches',
        'nextjs/server-client-components',
      ],
    },
    {
      label: 'SEO & Metadata',
      type: 'category',
      items: [
        'seo-metadata/metadata-api',
        'seo-metadata/og-twitter-structured-data',
        'seo-metadata/sitemaps-robots-crawl',
      ],
    },
    {
      label: 'TypeScript Essentials',
      type: 'category',
      items: [
        'typescript/why-typescript',
        'typescript/basic-types',
        'typescript/functions-types',
        'typescript/interfaces-types',
      ],
    },
    {
      label: 'PostgreSQL & SQL',
      type: 'category',
      items: [
        'sql/sql-introduction',
        'sql/database-setup',
        'sql/sql-fundamentals',
        'sql/crud-operations',
        'sql/advanced-queries',
        'sql/relationships-and-joins',
        'sql/indexing-performance',
      ],
    },
    {
      label: 'Blog CRUD Masterclass',
      type: 'category',
      items: [
        'blog-crud/introduction',
        'blog-crud/project-setup',
        'blog-crud/database-design',
        'blog-crud/folder-structure',
        'blog-crud/read-operation',
        'blog-crud/create-operation',
        'blog-crud/update-operation',
        'blog-crud/delete-operation',
        'blog-crud/error-handling',
        'blog-crud/validation-sanitization',
      ],
    },
    {
      label: 'Testing & Quality Assurance',
      type: 'category',
      items: [
        'testing/introduction',
      ],
    },
    {
      label: 'Performance Optimization',
      type: 'category',
      items: [
        'performance/optimization-guide',
      ],
    },
    {
      label: 'Real-Time Features',
      type: 'category',
      items: [
        'realtime/websockets',
      ],
    },
    {
      label: 'Database Advanced',
      type: 'category',
      items: [
        'database-advanced/migrations',
      ],
    },
    {
      label: 'Security',
      type: 'category',
      items: [
        'security/security-guide',
      ],
    },
    {
      label: 'API Design',
      type: 'category',
      items: [
        'api-design/rest-api',
      ],
    },
    {
      label: 'File Upload & Storage',
      type: 'category',
      items: [
        'file-uploads/image-uploads',
      ],
    },
    {
      label: 'Authentication',
      type: 'category',
      items: [
        'authentication/nextauth',
      ],
    },
    {
      label: 'Forms & Validation',
      type: 'category',
      items: [
        'forms-validation/schema-validation',
        'forms-validation/react-hook-form-server-actions',
        'forms-validation/complex-forms',
      ],
    },
    {
      label: 'State Management',
      type: 'category',
      items: [
        'state-management/client-state-stores',
        'state-management/server-vs-client-state',
        'state-management/form-state-management',
      ],
    },
    {
      label: 'Payments & Webhooks',
      type: 'category',
      items: [
        'payments/stripe-checkout',
        'payments/subscription-lifecycle',
      ],
    },
    {
      label: 'Analytics & Feature Flags',
      type: 'category',
      items: [
        'analytics-flags/product-analytics',
        'analytics-flags/feature-flags',
      ],
    },
    {
      label: 'i18n & Accessibility',
      type: 'category',
      items: [
        'i18n-accessibility/internationalization',
        'i18n-accessibility/accessibility',
        'i18n-accessibility/rtl-languages',
      ],
    },
    {
      label: 'Webhook Patterns',
      type: 'category',
      items: [
        'webhooks/webhook-fundamentals',
        'webhooks/retry-backoff',
        'webhooks/webhook-security',
      ],
    },
    {
      label: 'Error Handling',
      type: 'category',
      items: [
        'error-handling/error-boundaries',
      ],
    },
    {
      label: 'Error Handling',
      type: 'category',
      items: [
        'error-handling/error-boundaries',
      ],
    },
    {
      label: 'Background Jobs & Queues',
      type: 'category',
      items: [
        'queues/background-jobs',
      ],
    },
    {
      label: 'Caching Strategies',
      type: 'category',
      items: [
        'caching/caching-strategies',
      ],
    },
    {
      label: 'Monitoring & Logging',
      type: 'category',
      items: [
        'monitoring/logging-monitoring',
      ],
    },
    {
      label: 'Docker & Containers',
      type: 'category',
      items: [
        'docker/containerization',
      ],
    },
    {
      label: 'CI/CD Pipelines',
      type: 'category',
      items: [
        'ci-cd/github-actions',
      ],
    },
    {
      label: 'Capstone: SaaS Project',
      type: 'category',
      items: [
        'capstone-saas/architecture-tenancy',
        'capstone-saas/rls-implementation',
        'capstone-saas/subscription-gating',
        'capstone-saas/deploy-rate-limit',
      ],
    },
    {
      label: 'Transactions & ACID',
      type: 'category',
      items: [
        'transactions/acid-transactions',
      ],
    },
    {
      label: 'Full-Text Search',
      type: 'category',
      items: [
        'search/full-text-search',
      ],
    },
    {
      label: 'Email & Notifications',
      type: 'category',
      items: [
        'email/email-notifications',
      ],
    },
    {
      label: 'Scaling & Availability',
      type: 'category',
      items: [
        'scaling/high-availability',
      ],
    },
    {
      label: 'Rate Limiting',
      type: 'category',
      items: [
        'rate-limiting/quotas',
      ],
    },
    {
      label: 'Deployment',
      type: 'category',
      items: [
        'deployment/vercel-deployment',
      ],
    },
    {
      label: 'Mastery Guide',
      type: 'category',
      items: [
        'mastery/MASTERY_GUIDE',
        {
          label: 'Advanced Foundations',
          type: 'category',
          items: [
            'mastery/foundations-advanced/advanced-javascript',
          ],
        },
        {
          label: 'Backend Patterns',
          type: 'category',
          items: [
            'mastery/backend-mastery/nodejs-advanced',
          ],
        },
        {
          label: 'Database Optimization',
          type: 'category',
          items: [
            'mastery/database-mastery/sql-advanced',
          ],
        },
      ],
    },
    {
      label: 'Advanced Patterns',
      type: 'category',
      items: [
        'advanced/middleware-and-auth',
        'advanced/pagination-filtering',
        'advanced/caching-strategies',
        'advanced/api-best-practices',
        'advanced/security-practices',
        'advanced/deployment-guide',
      ],
    },
    {
      label: 'Reference',
      type: 'category',
      items: [
        'reference/folder-structure-checklist',
        'reference/common-patterns',
        'reference/troubleshooting',
        'reference/resources',
      ],
    },
  ],
  examplesSidebar: [
    {
      label: 'Complete Examples',
      type: 'category',
      items: [
        'examples/blog-application',
        'examples/todo-application',
        'examples/product-catalog',
      ],
    },
  ],
};

module.exports = sidebars;
