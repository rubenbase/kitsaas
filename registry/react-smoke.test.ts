import { createElement as h } from 'react'
import { renderToString } from 'react-dom/server'
import { expect, it } from 'vitest'

const load = (slug: string) =>
  import(`../.registry-types/react/components/ui/${slug}.tsx`)

it('Input shows its leading icon', async () => {
  const { Input, InputGroup } = await load('input')
  const html = renderToString(
    h(InputGroup, { leadingIcon: h('i') }, h(Input, { placeholder: 'Search' })),
  )
  expect(html).toContain('data-slot="input-leading-icon"><i>')
})

it('Label marks a required field only when asked', async () => {
  const { Label } = await load('label')
  expect(renderToString(h(Label, { required: true }, 'Name'))).toContain(
    'label-required',
  )
  expect(renderToString(h(Label, {}, 'Name'))).not.toContain('label-required')
})

it('Calendar renders its month grid', async () => {
  const { Calendar } = await load('calendar')
  expect(renderToString(h(Calendar, {}))).toContain('<table')
})
