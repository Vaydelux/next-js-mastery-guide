import React from 'react';
import ComponentCreator from '@docusaurus/ComponentCreator';

export default [
  {
    path: '/__docusaurus/debug',
    component: ComponentCreator('/__docusaurus/debug', '5ff'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/config',
    component: ComponentCreator('/__docusaurus/debug/config', '5ba'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/content',
    component: ComponentCreator('/__docusaurus/debug/content', 'a2b'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/globalData',
    component: ComponentCreator('/__docusaurus/debug/globalData', 'c3c'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/metadata',
    component: ComponentCreator('/__docusaurus/debug/metadata', '156'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/registry',
    component: ComponentCreator('/__docusaurus/debug/registry', '88c'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/routes',
    component: ComponentCreator('/__docusaurus/debug/routes', '000'),
    exact: true
  },
  {
    path: '/',
    component: ComponentCreator('/', '2f2'),
    routes: [
      {
        path: '/',
        component: ComponentCreator('/', '5e2'),
        routes: [
          {
            path: '/',
            component: ComponentCreator('/', 'd8b'),
            routes: [
              {
                path: '/advanced/api-best-practices',
                component: ComponentCreator('/advanced/api-best-practices', 'ee1'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/advanced/caching-strategies',
                component: ComponentCreator('/advanced/caching-strategies', '9d6'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/advanced/deployment-guide',
                component: ComponentCreator('/advanced/deployment-guide', 'c83'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/advanced/middleware-and-auth',
                component: ComponentCreator('/advanced/middleware-and-auth', '1b8'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/advanced/pagination-filtering',
                component: ComponentCreator('/advanced/pagination-filtering', '515'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/advanced/security-practices',
                component: ComponentCreator('/advanced/security-practices', 'cf4'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/analytics-flags/feature-flags',
                component: ComponentCreator('/analytics-flags/feature-flags', '9b2'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/analytics-flags/product-analytics',
                component: ComponentCreator('/analytics-flags/product-analytics', '828'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/api-design/rest-api',
                component: ComponentCreator('/api-design/rest-api', 'c0d'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/authentication/nextauth',
                component: ComponentCreator('/authentication/nextauth', 'd77'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/blog',
                component: ComponentCreator('/blog', '686'),
                exact: true
              },
              {
                path: '/blog-crud/create-operation',
                component: ComponentCreator('/blog-crud/create-operation', '75b'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/blog-crud/database-design',
                component: ComponentCreator('/blog-crud/database-design', '445'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/blog-crud/delete-operation',
                component: ComponentCreator('/blog-crud/delete-operation', '70f'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/blog-crud/error-handling',
                component: ComponentCreator('/blog-crud/error-handling', '841'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/blog-crud/folder-structure',
                component: ComponentCreator('/blog-crud/folder-structure', 'e9a'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/blog-crud/introduction',
                component: ComponentCreator('/blog-crud/introduction', '213'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/blog-crud/project-setup',
                component: ComponentCreator('/blog-crud/project-setup', 'a93'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/blog-crud/read-operation',
                component: ComponentCreator('/blog-crud/read-operation', 'efe'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/blog-crud/update-operation',
                component: ComponentCreator('/blog-crud/update-operation', '093'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/blog-crud/validation-sanitization',
                component: ComponentCreator('/blog-crud/validation-sanitization', 'bd2'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/caching/caching-strategies',
                component: ComponentCreator('/caching/caching-strategies', '087'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/capstone-saas/architecture-tenancy',
                component: ComponentCreator('/capstone-saas/architecture-tenancy', '89f'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/capstone-saas/deploy-rate-limit',
                component: ComponentCreator('/capstone-saas/deploy-rate-limit', 'c1c'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/capstone-saas/rls-implementation',
                component: ComponentCreator('/capstone-saas/rls-implementation', 'a5f'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/capstone-saas/subscription-gating',
                component: ComponentCreator('/capstone-saas/subscription-gating', '12a'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/ci-cd/github-actions',
                component: ComponentCreator('/ci-cd/github-actions', '808'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/database-advanced/migrations',
                component: ComponentCreator('/database-advanced/migrations', '2fb'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/deployment/vercel-deployment',
                component: ComponentCreator('/deployment/vercel-deployment', '031'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docker/containerization',
                component: ComponentCreator('/docker/containerization', '56c'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/email/email-notifications',
                component: ComponentCreator('/email/email-notifications', '7c5'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/error-handling/error-boundaries',
                component: ComponentCreator('/error-handling/error-boundaries', 'de1'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/examples/blog-application',
                component: ComponentCreator('/examples/blog-application', '1c7'),
                exact: true,
                sidebar: "examplesSidebar"
              },
              {
                path: '/examples/product-catalog',
                component: ComponentCreator('/examples/product-catalog', 'ce2'),
                exact: true,
                sidebar: "examplesSidebar"
              },
              {
                path: '/examples/todo-application',
                component: ComponentCreator('/examples/todo-application', '69a'),
                exact: true,
                sidebar: "examplesSidebar"
              },
              {
                path: '/file-uploads/image-uploads',
                component: ComponentCreator('/file-uploads/image-uploads', 'e1a'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/forms-validation/complex-forms',
                component: ComponentCreator('/forms-validation/complex-forms', '96f'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/forms-validation/react-hook-form-server-actions',
                component: ComponentCreator('/forms-validation/react-hook-form-server-actions', '89b'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/forms-validation/schema-validation',
                component: ComponentCreator('/forms-validation/schema-validation', 'e54'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/foundations/apis-and-http',
                component: ComponentCreator('/foundations/apis-and-http', '10f'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/foundations/async-programming',
                component: ComponentCreator('/foundations/async-programming', 'ae0'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/foundations/html-css-basics',
                component: ComponentCreator('/foundations/html-css-basics', '46b'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/foundations/javascript-essentials',
                component: ComponentCreator('/foundations/javascript-essentials', 'bd1'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/getting-started',
                component: ComponentCreator('/getting-started', 'e0c'),
                exact: true
              },
              {
                path: '/i18n-accessibility/accessibility',
                component: ComponentCreator('/i18n-accessibility/accessibility', '67a'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/i18n-accessibility/internationalization',
                component: ComponentCreator('/i18n-accessibility/internationalization', '802'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/i18n-accessibility/rtl-languages',
                component: ComponentCreator('/i18n-accessibility/rtl-languages', 'f2b'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/mastery/backend-mastery/nodejs-advanced',
                component: ComponentCreator('/mastery/backend-mastery/nodejs-advanced', '072'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/mastery/database-mastery/sql-advanced',
                component: ComponentCreator('/mastery/database-mastery/sql-advanced', '7df'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/mastery/foundations-advanced/advanced-javascript',
                component: ComponentCreator('/mastery/foundations-advanced/advanced-javascript', '2af'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/mastery/MASTERY_GUIDE',
                component: ComponentCreator('/mastery/MASTERY_GUIDE', 'f5c'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/monitoring/logging-monitoring',
                component: ComponentCreator('/monitoring/logging-monitoring', '955'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/nextjs-basics',
                component: ComponentCreator('/nextjs-basics', 'e8f'),
                exact: true
              },
              {
                path: '/nextjs/app-router-intro',
                component: ComponentCreator('/nextjs/app-router-intro', 'f71'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/nextjs/components-in-nextjs',
                component: ComponentCreator('/nextjs/components-in-nextjs', 'f79'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/nextjs/file-based-routing',
                component: ComponentCreator('/nextjs/file-based-routing', 'c36'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/nextjs/pages-and-layouts',
                component: ComponentCreator('/nextjs/pages-and-layouts', 'a4d'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/nextjs/server-client-components',
                component: ComponentCreator('/nextjs/server-client-components', 'c4e'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/nextjs/styling-approaches',
                component: ComponentCreator('/nextjs/styling-approaches', '143'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/nextjs/what-is-nextjs',
                component: ComponentCreator('/nextjs/what-is-nextjs', 'd0a'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/nodejs/environment-variables',
                component: ComponentCreator('/nodejs/environment-variables', '7c3'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/nodejs/modules-and-exports',
                component: ComponentCreator('/nodejs/modules-and-exports', '07b'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/nodejs/node-server-basics',
                component: ComponentCreator('/nodejs/node-server-basics', '423'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/nodejs/npm-pnpm-basics',
                component: ComponentCreator('/nodejs/npm-pnpm-basics', '81b'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/nodejs/setting-up-nodejs',
                component: ComponentCreator('/nodejs/setting-up-nodejs', 'ce4'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/nodejs/what-is-nodejs',
                component: ComponentCreator('/nodejs/what-is-nodejs', 'e6e'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/nodejs/working-with-files',
                component: ComponentCreator('/nodejs/working-with-files', '6db'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/payments/stripe-checkout',
                component: ComponentCreator('/payments/stripe-checkout', '7ee'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/payments/subscription-lifecycle',
                component: ComponentCreator('/payments/subscription-lifecycle', 'f56'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/performance/optimization-guide',
                component: ComponentCreator('/performance/optimization-guide', '228'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/queues/background-jobs',
                component: ComponentCreator('/queues/background-jobs', '975'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/rate-limiting/quotas',
                component: ComponentCreator('/rate-limiting/quotas', '28a'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/realtime/websockets',
                component: ComponentCreator('/realtime/websockets', 'c3e'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/reference/common-patterns',
                component: ComponentCreator('/reference/common-patterns', 'b78'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/reference/folder-structure-checklist',
                component: ComponentCreator('/reference/folder-structure-checklist', 'a35'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/reference/resources',
                component: ComponentCreator('/reference/resources', 'bde'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/reference/troubleshooting',
                component: ComponentCreator('/reference/troubleshooting', '72c'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/scaling/high-availability',
                component: ComponentCreator('/scaling/high-availability', '100'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/search/full-text-search',
                component: ComponentCreator('/search/full-text-search', '1e7'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/security/security-guide',
                component: ComponentCreator('/security/security-guide', 'da6'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/seo-metadata/metadata-api',
                component: ComponentCreator('/seo-metadata/metadata-api', '503'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/seo-metadata/og-twitter-structured-data',
                component: ComponentCreator('/seo-metadata/og-twitter-structured-data', '5a4'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/seo-metadata/sitemaps-robots-crawl',
                component: ComponentCreator('/seo-metadata/sitemaps-robots-crawl', '8d9'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/sql-fundamentals',
                component: ComponentCreator('/sql-fundamentals', 'f68'),
                exact: true
              },
              {
                path: '/sql/advanced-queries',
                component: ComponentCreator('/sql/advanced-queries', 'd71'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/sql/crud-operations',
                component: ComponentCreator('/sql/crud-operations', '197'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/sql/database-setup',
                component: ComponentCreator('/sql/database-setup', '888'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/sql/indexing-performance',
                component: ComponentCreator('/sql/indexing-performance', '09f'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/sql/relationships-and-joins',
                component: ComponentCreator('/sql/relationships-and-joins', 'b75'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/sql/sql-fundamentals',
                component: ComponentCreator('/sql/sql-fundamentals', '703'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/sql/sql-introduction',
                component: ComponentCreator('/sql/sql-introduction', '018'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/state-management/client-state-stores',
                component: ComponentCreator('/state-management/client-state-stores', '7d3'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/state-management/form-state-management',
                component: ComponentCreator('/state-management/form-state-management', 'ac8'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/state-management/server-vs-client-state',
                component: ComponentCreator('/state-management/server-vs-client-state', '89b'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/testing/introduction',
                component: ComponentCreator('/testing/introduction', '09f'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/transactions/acid-transactions',
                component: ComponentCreator('/transactions/acid-transactions', 'ad9'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/typescript/basic-types',
                component: ComponentCreator('/typescript/basic-types', '39b'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/typescript/functions-types',
                component: ComponentCreator('/typescript/functions-types', '14f'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/typescript/interfaces-types',
                component: ComponentCreator('/typescript/interfaces-types', 'f73'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/typescript/why-typescript',
                component: ComponentCreator('/typescript/why-typescript', 'ba3'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/webhooks/retry-backoff',
                component: ComponentCreator('/webhooks/retry-backoff', 'bc2'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/webhooks/webhook-fundamentals',
                component: ComponentCreator('/webhooks/webhook-fundamentals', 'a55'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/webhooks/webhook-security',
                component: ComponentCreator('/webhooks/webhook-security', '526'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/',
                component: ComponentCreator('/', 'fc9'),
                exact: true,
                sidebar: "tutorialSidebar"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    path: '*',
    component: ComponentCreator('*'),
  },
];
