import { expect, it } from 'vitest'
import { h } from 'vue'
import { renderToString } from 'vue/server-renderer'

const load = (framework: string, slug: string) =>
  import(`../.registry-types/${framework}/components/ui/${slug}.ts`)

const labels = [
  { innerHTML: '<b>bold</b>' },
  { __v_isVNode: true, type: 'p', props: { innerHTML: '<b>bold</b>' } },
]

it.each(labels)('Vue labels show an object as text: %o', async (label) => {
  const { ChartLegend } = await load('vue', 'chart')
  const { CardFact } = await load('vue', 'card')
  const legend = h(ChartLegend, { items: [{ label, color: 'red' }] })
  expect(await renderToString(legend)).not.toContain('<b>')
  expect(await renderToString(h(CardFact, { label: label as never }))).not.toContain('<b>')
})

it('CardFact prefers its label slot', async () => {
  const { CardFact } = await load('vue', 'card')
  const fact = h(CardFact, { label: 'prop' }, { label: () => h('i', 'slot') })
  expect(await renderToString(fact)).toContain('<dt><i>slot</i></dt>')
})

it.each(['svelte', 'web'])('%s aspectRatioAttrs writes one numeric declaration', async (fw) => {
  const { aspectRatioAttrs } = await load(fw, 'aspect-ratio')
  expect(aspectRatioAttrs({ ratio: 1.5 }).style).toBe('--aspect-ratio: 1.5')
  expect(aspectRatioAttrs().style).toBe('--aspect-ratio: 1')
  expect(aspectRatioAttrs({ ratio: '1;color:red' }).style).toBe('--aspect-ratio: NaN')
})
