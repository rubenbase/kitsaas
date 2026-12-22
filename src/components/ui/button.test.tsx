import { render } from '@solidjs/web'
import { flush } from 'solid-js'
import { expect, it } from 'vitest'

import { Button } from './button'

function mount(ui: Parameters<typeof render>[0]) {
  const host = document.createElement('div')
  render(ui, host)
  flush()
  return host.querySelector<HTMLElement>('[data-slot="button"]')!
}

it('defaults to a neutral, normal-size button', () => {
  const button = mount(() => <Button>Save</Button>)
  expect(button.tagName).toBe('BUTTON')
  expect(button.dataset.variant).toBe('neutral')
  expect(button.dataset.size).toBe('normal')
})

it('renders a link when given href', () => {
  const link = mount(() => <Button href="/charts">Charts</Button>)
  expect(link.tagName).toBe('A')
  expect(link.getAttribute('href')).toBe('/charts')
})
