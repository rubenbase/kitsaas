import { createRouter, defineRoutes, intentPreload } from '@solidjs/router'
import { lazy } from 'solid-js'

import { showDevOnly } from '#/env'
import { HomePage } from '#/routes/home'
import { NotFoundPage } from '#/routes/not-found'

const routes = defineRoutes([
  { path: '/', component: HomePage },
  {
    path: '/charts',
    component: lazy(async () => ({ default: (await import('#/routes/charts')).ChartsLayout })),
    children: () => import('#/routes/charts'),
  },
  {
    path: '/components',
    component: lazy(async () => ({
      default: (await import('#/routes/components')).ComponentsLayout,
    })),
    children: () => import('#/routes/components'),
  },
  // Development-only sections; production builds leave them out (see env.ts).
  ...(showDevOnly
    ? [
        {
          path: '/pages',
          component: lazy(async () => ({ default: (await import('#/routes/pages')).PagesPage })),
        },
        {
          path: '/blocks',
          component: lazy(async () => ({ default: (await import('#/routes/blocks')).BlocksPage })),
        },
      ]
    : []),
  { path: '*404', component: NotFoundPage },
])

export const Router = createRouter({ routes, preloadLinks: intentPreload() })
