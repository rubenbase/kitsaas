# Plan 003: Every published React component typechecks and renders

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving on. If
> anything in "STOP conditions" occurs, stop and report; do not improvise. When
> done, update this plan's row in `plans/README.md`, unless a reviewer told you
> they maintain the index.
>
> **Drift check (run first)**: `git diff --stat dbc7579..HEAD -- scripts/build-registry.mjs registry/overrides/react src/components/ui`
> If any of these changed, `git apply --check` in step 1 is the test: if it
> fails, STOP.

## Status

- **Priority**: P1
- **Effort**: M
- **Risk**: MED (the generator produces 54 of the 69 React files)
- **Depends on**: plans/002-verification-baseline.md
- **Category**: bug
- **Planned at**: commit `dbc7579` plus ui-sdk `0.1.0-beta.26`, 2026-12-21

## Why this matters

Kitsaas publishes each component for five frameworks as JSON under `public/r`.
`scripts/build-registry.mjs` writes the React files by rewriting the Solid
source with regular expressions. It misses Solid's `<Show>` and `<For>`, so
seven published files contain `import { Show } from 'react'` or `For`, which
React does not export: autocomplete, calendar, combobox, command, input, label
and password-input. They cannot work once installed. Others fail strict
typechecking. In total, there are 24 type errors in 13 files.

The React sidebar also drops the caller's `onClick`: when the sidebar is
collapsed, an item with a tooltip gets ui-sdk's trigger handler in its place.

## Current state

- `scripts/build-registry.mjs`: `generateReactSource` does the rewriting. It
  already has a pattern for Solid features React lacks: it writes a small local
  `omit` helper into the output. This plan extends that pattern to `Show` and
  `For`.

  ```js
  let needsOmitHelper = false
  ...
  if (items.includes('omit')) needsOmitHelper = true
  const reactItems = items.filter((s) => s !== 'omit')
  ```

- `registry/overrides/react/*.tsx`: hand-written files used instead of the
  generator. `item.tsx` and `sidebar.tsx` pass `undefined` as `usePart`'s third
  argument, where ui-sdk's React types require an object.
- `public/r/**`: generated output, and committed. Never edit it by hand.
- `registry/known-type-errors.json` and `scripts/check-registry-types.mjs` come
  from plan 002. The check fails if a file outside the list breaks, and also if
  a file on the list is fixed.

Do not add code comments.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Install | `pnpm install --frozen-lockfile` | exit 0 |
| Regenerate | `pnpm registry:build` | ends with `0 syntax errors` and five framework lines |
| Registry types | `pnpm registry:types` | exit 0 |
| Tests | `pnpm test` | all pass |
| Typecheck | `pnpm typecheck` | exit 0 |

## Scope

**In scope**:

- `scripts/build-registry.mjs` (`generateReactSource` and a constant above it)
- `registry/overrides/react/item.tsx`, `registry/overrides/react/sidebar.tsx`
- `registry/known-type-errors.json` (remove the `react/` entries)
- `public/r/react/**` (through `pnpm registry:build` only)
- `registry/react-smoke.test.ts` (create)

**Out of scope**:

- `src/components/ui/**`: the Solid source is correct. Do not simplify it to
  suit the generator.
- The Vue, Svelte and web generators. Their failures stay on the known list.
- `SidebarSeparator` in the React sidebar: plan 004 changes it.

## Git workflow

- Branch: `advisor/003-fix-react-registry`
- Commit style: a plain imperative sentence, for example
  `Add Badge, ported from opencode's @opencode/ui badge`.
- Do not push or open a PR unless the operator told you to.

## Steps

### Step 1: Apply the fix

This patch was tested against commit `dbc7579` with ui-sdk beta.26 and brought
React from 24 type errors to 0. Extract it from this file and apply it:

```bash
awk '/^```diff$/{p=1;next} /^```$/{p=0} p' plans/003-fix-react-registry.md > /tmp/kitsaas-003.patch
git apply --check /tmp/kitsaas-003.patch && git apply /tmp/kitsaas-003.patch
```

```diff
--- a/registry/overrides/react/item.tsx
+++ b/registry/overrides/react/item.tsx
@@ -72,7 +72,7 @@
 
 function RovingGroup({ loop, ...props }: Omit<ItemGroupProps, "roving">) {
   const handle = usePrimitive(itemGroupPrimitive, { loop });
-  return usePart(handle, "root", undefined, props as never, "div");
+  return usePart(handle, "root", {}, props as never, "div");
 }
 
 export function ItemGroup({ roving = false, ...props }: ItemGroupProps) {
--- a/registry/overrides/react/sidebar.tsx
+++ b/registry/overrides/react/sidebar.tsx
@@ -8,9 +8,11 @@
   useState,
   type AnchorHTMLAttributes,
   type ButtonHTMLAttributes,
+  type ComponentProps,
   type HTMLAttributes,
   type InputHTMLAttributes,
   type LiHTMLAttributes,
+  type ReactElement,
   type ReactNode,
 } from 'react'
 import type { StateOf } from '@ui-sdk/core'
@@ -163,7 +165,7 @@
     [handle, shortcut, sidebarConfig, snapshot],
   )
 
-  const element = usePart(handle, 'provider', undefined, { ...rest, children }, 'div')
+  const element = usePart(handle, 'provider', {}, { ...rest, children }, 'div')
 
   return (
     <SidebarContext.Provider value={ctx}>{element}</SidebarContext.Provider>
@@ -273,7 +275,7 @@
 
 export function SidebarInset({ as = 'main', ...rest }: SidebarInsetProps) {
   const sidebar = useSidebar()
-  return usePart(sidebar._handle, 'inset', undefined, rest, as)
+  return usePart(sidebar._handle, 'inset', {}, rest, as)
 }
 
 export type SidebarInputProps = InputHTMLAttributes<HTMLInputElement>
@@ -386,10 +388,9 @@
 }: SidebarMenuButtonProps) {
   const sidebar = useContext(SidebarContext)
 
-  const renderControl = (extra?: Record<string, unknown>) => {
+  const renderControl = (controlProps: Record<string, unknown>) => {
     const merged = {
-      ...rest,
-      ...extra,
+      ...controlProps,
       'data-slot': 'sidebar-menu-button',
       'data-variant': variant,
       'data-size': size,
@@ -425,14 +426,13 @@
     sidebar!.state === 'collapsed' &&
     sidebar!.collapsible === 'icon'
 
-  if (!showTooltip) return renderControl()
+  if (!showTooltip) return renderControl(rest)
 
   return (
     <Tooltip>
       <TooltipTrigger
-        render={(triggerProps) =>
-          renderControl(triggerProps as unknown as Record<string, unknown>)
-        }
+        {...(rest as ComponentProps<typeof TooltipTrigger>)}
+        render={(triggerProps) => renderControl(triggerProps) as ReactElement}
       />
       <TooltipContent side={sidebar?.side === 'right' ? 'left' : 'right'}>
         {tooltip}
--- a/scripts/build-registry.mjs
+++ b/scripts/build-registry.mjs
@@ -338,6 +338,28 @@
   ['autofocus', 'autoFocus'],
 ]
 
+const REACT_HELPERS = {
+  omit: `function omit<T extends object, const K extends readonly (keyof T)[]>(
+  obj: T,
+  ...keys: K
+): Omit<T, K[number]> {
+  const copy = { ...obj }
+  for (const key of keys) delete copy[key]
+  return copy
+}`,
+  Show: `function Show(props: { when: unknown; children: ReactNode }) {
+  return props.when ? props.children : null
+}`,
+  For: `function For<T>(props: {
+  each: readonly T[]
+  children: (item: T) => ReactNode
+}) {
+  return props.each.map((item, index) => (
+    <Fragment key={index}>{props.children(item)}</Fragment>
+  ))
+}`,
+}
+
 /**
  * Generates an idiomatic React 19 `.tsx` wrapper from the canonical Solid `.tsx` source.
  * Guarantees 0 TypeScript syntax errors.
@@ -355,12 +377,16 @@
         .map((s) => s.trim())
         .filter(Boolean)
         .map((s) => (s === 'JSX' ? 'ReactNode' : s))
-      const unique = [...new Set(items)]
+      const attributeTypes = [
+        ...solidSource.matchAll(/\bJSX\.(\w+Attributes)\b/g),
+      ].map((match) => match[1])
+      if (/<(Show|For)\b/.test(solidSource)) items.push('ReactNode')
+      const unique = [...new Set([...items, ...attributeTypes])]
       return `import type { ${unique.join(', ')} } from 'react'`
     },
   )
 
-  let needsOmitHelper = false
+  const helpers = []
   out = out.replace(
     /import \{([^}]+)\} from ['"]solid-js['"]\n?/g,
     (_, names) => {
@@ -368,8 +394,9 @@
         .split(',')
         .map((s) => s.trim())
         .filter(Boolean)
-      if (items.includes('omit')) needsOmitHelper = true
-      const reactItems = items.filter((s) => s !== 'omit')
+      helpers.push(...items.filter((s) => s in REACT_HELPERS))
+      const reactItems = items.filter((s) => !(s in REACT_HELPERS))
+      if (items.includes('For')) reactItems.push('Fragment')
       if (reactItems.length === 0) return ''
       return `import { ${reactItems.join(', ')} } from 'react'\n`
     },
@@ -377,6 +404,11 @@
 
   // 2. Replace Solid JSX types with ReactNode
   out = out.replace(/\bJSX\.Element\b/g, 'ReactNode')
+  out = out.replace(/\bJSX\.(\w+Attributes)\b/g, '$1')
+  out = out.replace(
+    /createContext<([^>]+)>\(\)/g,
+    'createContext<$1 | undefined>(undefined)',
+  )
 
   // 3. Convert Solid `class` prop references to React `className`
   out = out.replace(/'class'/g, "'className'")
@@ -402,18 +434,16 @@
     out = out.replace(new RegExp(`(\\s)${kebab}=`, 'g'), `$1${camel}=`)
   }
 
-  // 6. Add tiny local omit helper if used (keeps generic signatures 100% intact)
-  const omitHelper = needsOmitHelper
-    ? `\nfunction omit<T extends object, const K extends readonly (keyof T)[]>(\n  obj: T,\n  ...keys: K\n): Omit<T, K[number]> {\n  const copy = { ...obj }\n  for (const key of keys) delete copy[key]\n  return copy\n}\n`
-    : ''
-
-  // Insert omit helper right after the CSS import
-  if (omitHelper) {
+  // 6. Insert the local helpers this file uses right after the CSS import
+  if (helpers.length > 0) {
+    const helperSource = helpers
+      .map((name) => `\n${REACT_HELPERS[name]}\n`)
+      .join('')
     const cssImportRe = new RegExp(`import ['"]\\.\\/${slug}\\.css['"]\\n?`)
     if (cssImportRe.test(out)) {
-      out = out.replace(cssImportRe, (m) => `${m}${omitHelper}`)
+      out = out.replace(cssImportRe, (m) => `${m}${helperSource}`)
     } else {
-      out = `${omitHelper}\n${out}`
+      out = `${helperSource}\n${out}`
     }
   }
 
```

**Verify**: `git diff --stat` → three files: `item.tsx`, `sidebar.tsx`, `build-registry.mjs`

### Step 2: Regenerate and empty the React part of the known list

Run `pnpm registry:build`. Then delete every entry that starts with `react/`
from `registry/known-type-errors.json`.

**Verify**: `pnpm registry:types` → exit 0, no `react/` line in the output

**Verify**: `grep -rlE "import \{[^}]*(Show|For)[^}]*\} from 'react'" public/r/react` → no output

**Verify**: `git diff --name-only public/r | grep -v '^public/r/react/'` → no output

### Step 3: Add a render test

Typechecking does not prove that a component mounts. Create
`registry/react-smoke.test.ts`. It renders the files that `pnpm registry:types`
extracts to `.registry-types/react`, using the `react` project that plan 002 set
up in `vitest.config.ts`:

```ts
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
```

**Verify**: `pnpm registry:types && pnpm test` → all pass, including 3 new tests

## Test plan

Covered by step 3. The three cases exercise the three things the generator got
wrong: `Show`, `Show` inside a state render function, and `For`.

## Done criteria

- [ ] `pnpm registry:types` exits 0 and `grep -c '"react/' registry/known-type-errors.json` prints `0`
- [ ] `pnpm typecheck` and `pnpm test` exit 0
- [ ] `pnpm registry:build && git diff --exit-code public/r` exits 0 after committing
- [ ] Only in-scope files changed

## STOP conditions

- `git apply --check` fails.
- `pnpm registry:types` reports a React error after step 2. The patch was clean
  on beta.26, so the installed ui-sdk version is probably different.
- `scripts/check-registry-types.mjs` does not exist: plan 002 has not landed.

## Maintenance notes

- A Solid component that starts using `Switch`, `Index`, `createSignal` or
  another Solid API will break the React output again. `pnpm registry:types`
  catches it. The fix is a new entry in `REACT_HELPERS`, or a hand-written file
  in `registry/overrides/react`.
- Reviewers: read one regenerated file, such as `public/r/react/input.json`, as
  a user would receive it.
