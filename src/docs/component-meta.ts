export type ComponentPropDoc = {
  name: string
  type: string
  description: string
}

export type ComponentPartDoc = {
  name: string
  props: ComponentPropDoc[]
}

export type DataAttributeDoc = {
  attribute: string
  values: string[]
  description: string
}

export type ComponentMeta = {
  parts: ComponentPartDoc[]
  slots: string[]
  anatomy: string
  importSnippet: string
  usageSnippet: string
  dataAttributes: DataAttributeDoc[]
  cssVariables: string[]
  snippetLabels: string[]
}

function dedent(raw: string): string {
  const lines = raw.replace(/\r\n/g, '\n').split('\n')
  while (lines.length && lines[0].trim() === '') lines.shift()
  while (lines.length && lines[lines.length - 1].trim() === '') lines.pop()

  let minIndent = Infinity
  for (const line of lines) {
    if (!line.trim()) continue
    const match = line.match(/^\s*/)
    if (match && match[0].length < minIndent) {
      minIndent = match[0].length
    }
  }
  if (!Number.isFinite(minIndent) || minIndent === 0) {
    return lines.join('\n')
  }
  return lines.map((line) => line.slice(minIndent)).join('\n')
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function listGroupSnippetLabels(demoSource: string | null): string[] {
  if (!demoSource) return []
  const labels = [
    ...demoSource.matchAll(/<Group\b[^>]*\blabel=(?:"([^"]+)"|'([^']+)')/g),
  ].map((match) => match[1] ?? match[2])
  return [...new Set(labels)].filter(
    (label) => extractGroupSnippet(demoSource, label) !== null,
  )
}

/**
 * Extracts a clean, copyable Solid JSX snippet for `<Group label="...">` from
 * the component's raw demo file, keeping only the relevant imports.
 */
export function extractGroupSnippet(
  demoSource: string | null,
  label: string,
): string | null {
  if (!demoSource) return null

  const pattern = new RegExp(
    `<Group\\b[^>]*\\blabel=(?:"${escapeRegExp(label)}"|'${escapeRegExp(label)}')[^>]*>`,
  )
  const openMatch = pattern.exec(demoSource)
  if (!openMatch) return null

  const bodyStart = openMatch.index + openMatch[0].length
  let depth = 1
  let cursor = bodyStart

  const tagRe = /<\/?Group\b[^>]*>/g
  tagRe.lastIndex = bodyStart

  let bodyEnd = -1
  while (depth > 0) {
    const next = tagRe.exec(demoSource)
    if (!next) break
    const token = next[0]
    if (token.startsWith('</Group')) {
      depth -= 1
      if (depth === 0) {
        bodyEnd = next.index
        break
      }
    } else if (!token.endsWith('/>')) {
      depth += 1
    }
    cursor = tagRe.lastIndex
  }

  if (bodyEnd === -1 || bodyEnd < cursor - 100000) return null

  const inner = dedent(demoSource.slice(bodyStart, bodyEnd))
  if (!inner) return null

  // Collect matching import statements used in the extracted snippet.
  const importRe = /^import\s+(?:type\s+)?\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/gm
  const imports: string[] = []
  let imp: RegExpExecArray | null
  while ((imp = importRe.exec(demoSource)) !== null) {
    const mod = imp[2]
    if (mod.startsWith('./') || mod.startsWith('../')) continue
    const specifiers = imp[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((spec) => {
        const clean = spec
          .replace(/^type\s+/, '')
          .split(/\s+as\s+/)
          .pop()
          ?.trim()
        if (!clean) return false
        return new RegExp(`\\b${escapeRegExp(clean)}\\b`).test(inner)
      })

    if (specifiers.length > 0) {
      const joined =
        specifiers.length > 3
          ? `{\n  ${specifiers.join(',\n  ')},\n}`
          : `{ ${specifiers.join(', ')} }`
      imports.push(`import ${joined} from '${mod}'`)
    }
  }

  const indentedBody = inner
    .split('\n')
    .map((line) => (line ? `    ${line}` : ''))
    .join('\n')

  const needsFragment =
    /^<[A-Za-z]/.test(inner) &&
    (inner.match(/\n<[A-Za-z]/g)?.length ?? 0) > 0 &&
    !inner.startsWith('<>')

  const wrapped = needsFragment
    ? `export function Example() {\n  return (\n    <>\n${indentedBody}\n    </>\n  )\n}`
    : `export function Example() {\n  return (\n${indentedBody}\n  )\n}`

  return imports.length > 0 ? `${imports.join('\n')}\n\n${wrapped}` : wrapped
}

const KNOWN_ATTR_DESCRIPTIONS: Record<string, string> = {
  'data-open': 'Present while the popup, panel, or item is open.',
  'data-closed': 'Present while the element is closed.',
  'data-selected': 'Present when the option, tab, or item is selected.',
  'data-checked': 'Present when the control is checked.',
  'data-unchecked': 'Present when the control is unchecked.',
  'data-indeterminate': 'Present when the control is in a mixed state.',
  'data-pressed': 'Present while a toggle or button is pressed.',
  'data-highlighted': 'Present while keyboard or pointer navigation highlights the item.',
  'data-disabled': 'Present when the control or item is disabled.',
  'data-readonly': 'Present when the control is read-only.',
  'data-invalid': 'Present when the field or control fails validation.',
  'data-placeholder': 'Present while placeholder text is displayed.',
  'data-pending': 'Present while an async press action is running.',
  'data-active': 'Present when the control represents the active route or item.',
  'data-expanded': 'Present when a trigger has opened its controlled popup.',
  'data-starting-style': 'Present on the initial mount frame for CSS enter transitions.',
  'data-ending-style': 'Present while the element plays its CSS exit transition.',
  'data-side': 'Resolved placement edge relative to the trigger.',
  'data-align': 'Resolved alignment along the placement edge.',
  'data-orientation': 'Layout axis of the control or group.',
  'data-variant': 'Visual style variant applied to the component.',
  'data-size': 'Height and density preset.',
  'data-appearance': 'Trigger or field presentation style.',
  'data-surface': 'Background fill surface preset.',
  'data-numeric': 'Enables tabular numerals for aligned figures.',
  'data-scrollable': 'Marks a scrollable popup viewport.',
  'data-state': 'Pinned visual interaction state for previews and tests.',
  'data-icon': 'Present when a leading icon is rendered inside the control.',
}

function buildAnatomyTree(parts: string[]): string {
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0]

  const [root, ...rest] = parts
  const lines = [root]

  const childPartRe =
    /(Item|Group|Separator|Empty|Header|Footer|Title|Description|Close|Option|Row|Cell)/

  const contentIndex = rest.findIndex((p) =>
    /(Content|Panel|List|Viewport|Popup)$/.test(p),
  )

  const topLevelFlags = rest.map((part, index) => {
    const isUnderContent =
      contentIndex !== -1 && index > contentIndex && childPartRe.test(part)
    return !isUnderContent
  })

  const lastTopIndex = topLevelFlags.lastIndexOf(true)

  rest.forEach((part, index) => {
    const isTop = topLevelFlags[index]
    if (!isTop) {
      const nextIsChild =
        index + 1 < rest.length && !topLevelFlags[index + 1]
      const branch = nextIsChild ? '├── ' : '└── '
      const parentContinues = lastTopIndex > contentIndex
      lines.push(`${parentContinues ? '│   ' : '    '}${branch}${part}`)
    } else {
      lines.push(`${index === lastTopIndex ? '└── ' : '├── '}${part}`)
    }
  })

  return lines.join('\n')
}

function buildUsageSnippet(
  partNames: string[],
  demoTsx?: string | null,
): { usageSnippet: string; usedParts: string[] } {
  if (partNames.length === 0) return { usageSnippet: '', usedParts: [] }

  const root = partNames[0]
  const has = (suffix: string) => partNames.includes(`${root}${suffix}`)
  const part = (suffix: string) => `${root}${suffix}`

  // If the demo uses `<Root ... />` self-closing (e.g. Calendar, Input, Switch, Slider),
  // show the clean one-liner.
  if (demoTsx && new RegExp(`<${escapeRegExp(root)}(?:\\s[^>]*)?/>`).test(demoTsx)) {
    return { usageSnippet: `<${root} />`, usedParts: [root] }
  }

  if (partNames.length === 1) {
    return {
      usageSnippet: `<${root}>${root}</${root}>`,
      usedParts: [root],
    }
  }

  const used = new Set<string>([root])
  const lines: string[] = [`<${root}>`]

  // Tabs pattern: List -> Tab + Panel
  if (has('List') && has('Tab') && has('Panel')) {
    used.add(part('List'))
    used.add(part('Tab'))
    used.add(part('Panel'))
    lines[0] = `<${root} defaultValue="one">`
    lines.push(`  <${part('List')}>`)
    lines.push(`    <${part('Tab')} value="one">Tab 1</${part('Tab')}>`)
    lines.push(`    <${part('Tab')} value="two">Tab 2</${part('Tab')}>`)
    lines.push(`  </${part('List')}>`)
    lines.push(`  <${part('Panel')} value="one">Panel content</${part('Panel')}>`)
  } else if (has('Trigger') && has('Content')) {
    // Overlay / popup pattern (Dialog, Popover, Select, Menu, Tooltip, Drawer, etc.)
    used.add(part('Trigger'))
    used.add(part('Content'))
    if (has('Value')) {
      used.add(part('Value'))
      lines.push(`  <${part('Trigger')}>`)
      lines.push(`    <${part('Value')} placeholder="Select..." />`)
      lines.push(`  </${part('Trigger')}>`)
    } else {
      lines.push(`  <${part('Trigger')}>Open</${part('Trigger')}>`)
    }
    lines.push(`  <${part('Content')}>`)
    if (has('Title')) {
      used.add(part('Title'))
      lines.push(`    <${part('Title')}>Title</${part('Title')}>`)
    }
    if (has('Description')) {
      used.add(part('Description'))
      lines.push(`    <${part('Description')}>Description</${part('Description')}>`)
    }
    if (has('Item')) {
      used.add(part('Item'))
      lines.push(`    <${part('Item')} value="one">Option 1</${part('Item')}>`)
      lines.push(`    <${part('Item')} value="two">Option 2</${part('Item')}>`)
    } else if (!has('Title') && !has('Description')) {
      lines.push(`    Content`)
    }
    lines.push(`  </${part('Content')}>`)
  } else if (has('Input') && has('Content')) {
    // Combobox / Autocomplete / Command pattern
    used.add(part('Input'))
    used.add(part('Content'))
    lines.push(`  <${part('Input')} placeholder="Search..." />`)
    lines.push(`  <${part('Content')}>`)
    if (has('Item')) {
      used.add(part('Item'))
      lines.push(`    <${part('Item')} value="one">Option 1</${part('Item')}>`)
      lines.push(`    <${part('Item')} value="two">Option 2</${part('Item')}>`)
    }
    lines.push(`  </${part('Content')}>`)
  } else if (has('Item') && has('Trigger') && has('Panel')) {
    // Accordion pattern
    used.add(part('Item'))
    used.add(part('Trigger'))
    used.add(part('Panel'))
    lines.push(`  <${part('Item')} value="one">`)
    lines.push(`    <${part('Trigger')}>Item 1</${part('Trigger')}>`)
    lines.push(`    <${part('Panel')}>Panel content</${part('Panel')}>`)
    lines.push(`  </${part('Item')}>`)
  } else if (has('Trigger') && has('Panel')) {
    // Collapsible pattern
    used.add(part('Trigger'))
    used.add(part('Panel'))
    lines.push(`  <${part('Trigger')}>Toggle</${part('Trigger')}>`)
    lines.push(`  <${part('Panel')}>Panel content</${part('Panel')}>`)
  } else if (has('Item')) {
    // Group / List pattern (SegmentedControl, RadioGroup, Listbox, Tree, Timeline, etc.)
    used.add(part('Item'))
    lines.push(`  <${part('Item')} value="one">Item 1</${part('Item')}>`)
    lines.push(`  <${part('Item')} value="two">Item 2</${part('Item')}>`)
  } else {
    // Fallback: include up to 3 direct subparts
    for (const sub of partNames.slice(1, 4)) {
      used.add(sub)
      lines.push(`  <${sub} />`)
    }
  }

  lines.push(`</${root}>`)
  const usedParts = partNames.filter((name) => used.has(name))
  return { usageSnippet: lines.join('\n'), usedParts }
}

/**
 * Automatically extracts exported parts, custom prop definitions, composition
 * anatomy, CSS `data-*` attributes, and component CSS custom properties from
 * the component's `.tsx` and `.css` source files.
 */
export function extractComponentMeta(
  uiTsx: string | null,
  uiCss: string | null,
  slug: string,
  demoTsx?: string | null,
): ComponentMeta {
  const partNames: string[] = []
  const partPropsMap = new Map<string, ComponentPropDoc[]>()

  if (uiTsx) {
    // 1. Find exported component functions (PascalCase)
    const fnRe = /export\s+function\s+([A-Z][A-Za-z0-9]*)\s*\(/g
    let m: RegExpExecArray | null
    while ((m = fnRe.exec(uiTsx)) !== null) {
      if (!partNames.includes(m[1])) {
        partNames.push(m[1])
      }
    }

    // 2. Parse exported Props types for custom JSDoc-annotated props
    const typeRe =
      /export\s+type\s+([A-Z][A-Za-z0-9]*)Props\s*=\s*[\s\S]*?\{([\s\S]*?)\n\}/g
    while ((m = typeRe.exec(uiTsx)) !== null) {
      const partName = m[1]
      const body = m[2]
      const props: ComponentPropDoc[] = []

      const lines = body.split('\n')
      let pendingDoc = ''
      for (const rawLine of lines) {
        const line = rawLine.trim()
        if (!line) continue
        if (line.startsWith('/**')) {
          pendingDoc = line
            .replace(/^\/\*\*\s*/, '')
            .replace(/\s*\*\/$/, '')
            .trim()
          continue
        }
        if (line.startsWith('*')) {
          const text = line
            .replace(/^\*\s?/, '')
            .replace(/\s*\*\/$/, '')
            .trim()
          if (text) pendingDoc = pendingDoc ? `${pendingDoc} ${text}` : text
          continue
        }
        const propMatch = line.match(/^([a-zA-Z0-9_]+)(\?)?\s*:\s*(.+?);?$/)
        if (propMatch) {
          const [, name, , type] = propMatch
          if (name === 'class' || name === 'render' || name === 'children') {
            pendingDoc = ''
            continue
          }
          props.push({
            name,
            type: type.trim(),
            description: pendingDoc,
          })
          pendingDoc = ''
        }
      }

      if (props.length > 0) {
        partPropsMap.set(partName, props)
      }
    }
  }

  const parts: ComponentPartDoc[] = partNames.map((name) => ({
    name,
    props: partPropsMap.get(name) ?? [],
  }))

  const slots = new Set<string>()
  const attrValues = new Map<string, Set<string>>()
  const cssVars = new Set<string>()

  if (uiCss) {
    // Extract [data-slot="..."] (skip legacy upstream -v2- aliases)
    const slotRe = /\[data-slot=["']([^"']+)["']\]/g
    let m: RegExpExecArray | null
    while ((m = slotRe.exec(uiCss)) !== null) {
      if (!m[1].includes('-v2-')) {
        slots.add(m[1])
      }
    }

    // Extract [data-xyz] and [data-xyz="value"]
    const ignoredAttrs = new Set([
      'data-slot',
      'data-color-scheme',
      'data-component',
      'data-popper-positioner',
    ])
    const attrRe = /\[(data-[a-z0-9-]+)(?:=["']([^"']+)["'])?\]/g
    while ((m = attrRe.exec(uiCss)) !== null) {
      const attr = m[1]
      const val = m[2]
      if (ignoredAttrs.has(attr)) continue
      let set = attrValues.get(attr)
      if (!set) {
        set = new Set<string>()
        attrValues.set(attr, set)
      }
      if (val) set.add(val)
    }

    // Extract component-level CSS custom properties (excluding global --v2-*, --oc-*, --font-*)
    const varRe = /--([a-z][a-z0-9-]*)/g
    while ((m = varRe.exec(uiCss)) !== null) {
      const full = `--${m[1]}`
      if (
        full.startsWith('--v2-') ||
        full.startsWith('--oc-') ||
        full.startsWith('--font-') ||
        full.startsWith('--line-height-') ||
        full.startsWith('--letter-spacing-')
      ) {
        continue
      }
      cssVars.add(full)
    }
  }

  const dataAttributes: DataAttributeDoc[] = Array.from(attrValues.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([attribute, values]) => ({
      attribute,
      values: Array.from(values).sort(),
      description:
        KNOWN_ATTR_DESCRIPTIONS[attribute] ??
        `Styling hook controlled by the component's ${attribute.replace('data-', '')} state.`,
    }))

  const { usageSnippet, usedParts } = buildUsageSnippet(partNames, demoTsx)
  const importNames = usedParts.length > 0 ? usedParts : partNames

  const importList =
    importNames.length > 3
      ? `{\n  ${importNames.join(',\n  ')},\n}`
      : `{ ${importNames.join(', ')} }`

  const importSnippet =
    importNames.length > 0
      ? `import ${importList} from '#/components/ui/${slug}'`
      : `import * as Component from '#/components/ui/${slug}'`

  return {
    parts,
    slots: Array.from(slots),
    anatomy: buildAnatomyTree(partNames),
    importSnippet,
    usageSnippet,
    dataAttributes,
    cssVariables: Array.from(cssVars).sort(),
    snippetLabels: listGroupSnippetLabels(demoTsx ?? null),
  }
}
