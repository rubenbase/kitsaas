import { render } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Menu, MenuTrigger } from './menu'
import {
  Sidebar,
  SidebarGroupAction,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuSubButton,
  SidebarProvider,
  SidebarSeparator,
} from './sidebar'

let dispose = () => {}

function mount(ui: Parameters<typeof render>[0]) {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  })) as unknown as typeof window.matchMedia
  const host = document.createElement('div')
  document.body.append(host)
  const unmount = render(ui, host)
  flush()
  dispose = () => {
    unmount()
    host.remove()
  }
  return (slot: string) =>
    host.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!
}

afterEach(() => dispose())

describe('SidebarMenuButton', () => {
  it.each([
    ['expanded', true],
    ['collapsed', false],
  ])('runs onClick and keeps class while %s', async (state, open) => {
    const onClick = vi.fn()
    const find = mount(() => (
      <SidebarProvider defaultOpen={open as boolean}>
        <Sidebar collapsible="icon">
          <SidebarMenuButton tooltip="Inbox" class="mine" onClick={onClick}>
            Inbox
          </SidebarMenuButton>
        </Sidebar>
      </SidebarProvider>
    ))
    await Promise.resolve()
    flush()
    expect(find('sidebar-provider').dataset.state).toBe(state)
    const button = find('sidebar-menu-button')
    expect(button.classList.contains('mine')).toBe(true)
    button.click()
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('stays the same focused element when it becomes active', () => {
    const [active, setActive] = createSignal(false)
    const find = mount(() => (
      <SidebarProvider>
        <SidebarMenuButton isActive={active()}>Inbox</SidebarMenuButton>
      </SidebarProvider>
    ))
    const button = find('sidebar-menu-button')
    button.focus()
    setActive(true)
    flush()
    expect(find('sidebar-menu-button')).toBe(button)
    expect(document.activeElement).toBe(button)
    expect(button.hasAttribute('data-sidebar-active')).toBe(true)
  })
})

it('SidebarMenuSubButton follows isActive', () => {
  const [active, setActive] = createSignal(false)
  const find = mount(() => (
    <SidebarMenuSubButton isActive={active()}>Inputs</SidebarMenuSubButton>
  ))
  expect(find('sidebar-menu-sub-button').hasAttribute('data-sidebar-active')).toBe(false)
  setActive(true)
  flush()
  expect(find('sidebar-menu-sub-button').hasAttribute('data-sidebar-active')).toBe(true)
})

it('SidebarMenuAction follows aria-expanded and showOnHover', () => {
  const [open, setOpen] = createSignal(false)
  const find = mount(() => (
    <SidebarMenuAction aria-expanded={open() ? 'true' : 'false'} showOnHover={open()} />
  ))
  setOpen(true)
  flush()
  expect(find('sidebar-menu-action').getAttribute('aria-expanded')).toBe('true')
  expect(find('sidebar-menu-action').hasAttribute('data-show-on-hover')).toBe(true)
})

it.each([
  ['sidebar-menu-action', SidebarMenuAction],
  ['sidebar-group-action', SidebarGroupAction],
])('%s keeps its styles inside a menu trigger', (slot, Action) => {
  const find = mount(() => (
    <Menu>
      <MenuTrigger render={(triggerProps) => <Action {...triggerProps} />} />
    </Menu>
  ))
  expect(find(slot).getAttribute('aria-haspopup')).toBe('menu')
})

it('SidebarSeparator carries the attribute its styles select', () => {
  const find = mount(() => <SidebarSeparator />)
  expect(find('separator').hasAttribute('data-sidebar-separator')).toBe(true)
})
