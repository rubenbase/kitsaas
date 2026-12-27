import { render } from '@solidjs/web'
import { flush } from 'solid-js'
import { expect, it } from 'vitest'

import { AspectRatio } from './aspect-ratio'

it('adds only its own declaration to a string style', () => {
  const host = document.createElement('div')
  render(() => <AspectRatio style="width:50%" ratio={'2;color:red' as never} />, host)
  flush()
  const { style } = host.querySelector<HTMLElement>('[data-slot="aspect-ratio"]')!
  expect(style.width).toBe('50%')
  expect(style.color).toBe('')
})
