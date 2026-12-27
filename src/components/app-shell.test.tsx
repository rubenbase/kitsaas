import { createRouter, defineRoutes } from '@solidjs/router'
import { render } from '@solidjs/web'
import { lazy } from 'solid-js'
import { expect, test, vi } from 'vitest'

import { AppShell } from './app-shell'

test('a page file that fails to load leaves the other links working', async () => {
  const reported = vi.fn((event: Event) => event.preventDefault())
  window.addEventListener('error', reported)
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )

  const missingFile = new TypeError('Failed to fetch dynamically imported module')
  const Router = createRouter({
    routes: defineRoutes([
      { path: '/', component: () => <h1>Home</h1> },
      { path: '/charts', component: lazy(() => Promise.reject(missingFile)) },
      { path: '/components', component: () => <h1>Components</h1> },
    ]),
  })
  const root = document.body.appendChild(document.createElement('div'))
  const dispose = render(() => <Router>{(props) => <AppShell>{props.children}</AppShell>}</Router>, root)
  const heading = () => root.querySelector('h1')?.textContent
  const follow = (href: string) => root.querySelector<HTMLElement>(`nav a[href="${href}"]`)?.click()

  await vi.waitFor(() => expect(heading()).toBe('Home'))
  follow('/charts')
  await vi.waitFor(() => expect(heading()).toBe('This page did not load'))
  expect(reported).toHaveBeenCalledOnce()
  follow('/components')
  await vi.waitFor(() => expect(heading()).toBe('Components'))

  dispose()
})
