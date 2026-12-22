// @vitest-environment jsdom -- the test clicks a rendered button
import { act, createElement as h } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'

const sidebarPath = '../.registry-types/react/components/ui/sidebar.tsx'

it.each([
  ['expanded', true],
  ['collapsed', false],
])('React SidebarMenuButton runs onClick while %s', async (state, open) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }))
  const { Sidebar, SidebarMenuButton, SidebarProvider } = await import(
    sidebarPath
  )
  const onClick = vi.fn()
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  await act(async () =>
    root.render(
      h(
        SidebarProvider,
        { defaultOpen: open },
        h(
          Sidebar,
          { collapsible: 'icon' },
          h(SidebarMenuButton, { tooltip: 'Inbox', onClick }, 'Inbox'),
        ),
      ),
    ),
  )
  const find = (slot: string) =>
    host.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!
  expect(find('sidebar-provider').dataset.state).toBe(state)
  await act(async () => find('sidebar-menu-button').click())
  expect(onClick).toHaveBeenCalledTimes(1)
  await act(async () => root.unmount())
  host.remove()
})
