# Plan 004: Sidebar items keep their clicks, focus and highlight

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving on. If
> anything in "STOP conditions" occurs, stop and report; do not improvise. When
> done, update this plan's row in `plans/README.md`, unless a reviewer told you
> they maintain the index.
>
> **Drift check (run first)**: `git diff --stat dbc7579..HEAD -- src/components/ui/sidebar.tsx src/components/ui/sidebar.css registry/overrides`
> Plan 003 changes `registry/overrides/react`; that is expected. If
> `git apply --check` in step 2 fails, STOP.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: MED (this is the most used layout component, and users copy it)
- **Depends on**: plans/002-verification-baseline.md, plans/003-fix-react-registry.md
- **Category**: bug
- **Planned at**: commit `dbc7579` plus ui-sdk `0.1.0-beta.26`, 2026-12-21

## Why this matters

The first three of these happen on the live demo at `/components/sidebar`:

1. With the sidebar collapsed to icons, clicking an item that has a `tooltip`
   does nothing. The caller's `onClick`, `class`, `style` and `ref` are lost.
2. Clicking an item that becomes active replaces its DOM element. Keyboard focus
   falls to `<body>`, so a keyboard user loses their place.
3. `SidebarMenuSubButton` never shows its active highlight after first render.
   `SidebarMenuAction` has the same fault, so a menu trigger built on it keeps
   announcing "collapsed" when open.
4. `SidebarSeparator`'s spacing never applies.

## Current state

- `src/components/ui/sidebar.tsx`: the Solid component, about 680 lines.
- `src/components/ui/sidebar.css`: its styles.
- `registry/overrides/{react,vue}/sidebar.*`: hand-written versions for other
  frameworks. They have the separator bug too.

**Solid 2 background.** A component's body runs once. Reading `props.x` there, or
spreading `{...props}` into a plain object, takes a snapshot that never updates.
Reads inside JSX, or through a getter on an object passed to `merge`, stay live.

Causes, in the current code:

- Lines 464-471: `sharedProps` spreads everything into a plain object. It is
  called inside `<Show fallback={...}>`, so any prop change rebuilds the element
  (bug 2). In the tooltip branch, `...extra` comes after `...rest`, so ui-sdk's
  `onClick` replaces the caller's (bug 1).
- Lines 534-538 and 629-634: plain objects built in the component body (bug 3).
- Line 354: passes `data-slot="sidebar-separator"`, but ui-sdk's Separator always
  sets `data-slot="separator"`, so the CSS rule never matches (bug 4).

The fix passes the caller's props to `TooltipTrigger`, which merges handlers,
and builds attributes with `merge` and getters. For the separator it follows
`ItemSeparator` in `src/components/ui/item.tsx`, which marks itself with
`data-item-separator`. The old CSS selector stays, because Svelte and web users
put `data-slot="sidebar-separator"` on plain elements.

Do not add code comments.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Tests | `pnpm test` | all pass |
| Typecheck | `pnpm typecheck` | exit 0 |
| Regenerate registry | `pnpm registry:build` | `0 syntax errors` |
| Registry types | `pnpm registry:types` | exit 0 |

## Scope

**In scope**:

- `src/components/ui/sidebar.tsx`, `src/components/ui/sidebar.css`
- `src/components/ui/sidebar.test.tsx` (create)
- `registry/overrides/react/sidebar.tsx`, `registry/overrides/vue/sidebar.ts`
- `public/r/**/sidebar.json` (through `pnpm registry:build` only)

**Out of scope**:

- `sidebar-primitive.ts`, including how `storageKey` restores state.
- The mobile drawer branch of `Sidebar`, and the `mod+b` listener. Both have
  known faults listed in `plans/README.md`.
- The demo in `src/routes/components/demos/sidebar.tsx`. It is correct.

## Git workflow

- Branch: `advisor/004-fix-sidebar-items`
- Commit style: a plain imperative sentence.
- Do not push or open a PR unless the operator told you to.

## Steps

### Step 1: Write the failing tests

Create `src/components/ui/sidebar.test.tsx`:

```tsx
import { render } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  Sidebar,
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

it('SidebarSeparator carries the attribute its styles select', () => {
  const find = mount(() => <SidebarSeparator />)
  expect(find('separator').hasAttribute('data-sidebar-separator')).toBe(true)
})
```

**Verify**: `pnpm test` → in this file, exactly 5 tests fail and 1 passes. The one
that passes is `runs onClick and keeps class while expanded`.

### Step 2: Apply the fix

This patch was tested on ui-sdk beta.26 and makes all six tests pass. Extract it
from this file and apply it:

```bash
awk '/^```diff$/{p=1;next} /^```$/{p=0} p' plans/004-fix-sidebar-items.md > /tmp/kitsaas-004.patch
git apply --check /tmp/kitsaas-004.patch && git apply /tmp/kitsaas-004.patch
```

```diff
--- a/src/components/ui/sidebar.tsx
+++ b/src/components/ui/sidebar.tsx
@@ -1,4 +1,4 @@
-import type { JSX } from '@solidjs/web'
+import type { ComponentProps, JSX } from '@solidjs/web'
 import type { StateOf } from '@ui-sdk/core'
 import {
   usePart,
@@ -14,6 +14,7 @@
   omit,
   onCleanup,
   Show,
+  untrack,
   useContext,
 } from 'solid-js'
 
@@ -351,7 +352,7 @@
 export type SidebarSeparatorProps = SeparatorProps
 
 export function SidebarSeparator(props: SidebarSeparatorProps) {
-  return <Separator data-slot="sidebar-separator" decorative {...props} />
+  return <Separator decorative {...props} data-sidebar-separator="" />
 }
 
 export type SidebarContentProps = JSX.HTMLAttributes<HTMLDivElement>
@@ -375,7 +376,7 @@
   const rest = omit(props, 'render')
 
   if (props.render) {
-    return props.render({ 'data-slot': 'sidebar-group-label', ...rest })
+    return props.render(merge({ 'data-slot': 'sidebar-group-label' }, rest))
   }
 
   return <div data-slot="sidebar-group-label" {...rest} />
@@ -391,7 +392,7 @@
   const rest = omit(props, 'render', 'type')
 
   if (props.render) {
-    return props.render({ 'data-slot': 'sidebar-group-action', ...rest })
+    return props.render(merge({ 'data-slot': 'sidebar-group-action' }, rest))
   }
 
   return (
@@ -419,8 +420,54 @@
 
 export function SidebarMenuItem(props: SidebarMenuItemProps) {
   return <li data-slot="sidebar-menu-item" {...props} />
+}
+
+type MenuControlProps = {
+  href?: string
+  target?: string
+  rel?: string
+  render?: (props: Record<string, unknown>) => JSX.Element
+  type?: 'button' | 'submit' | 'reset'
+  children?: JSX.Element
 }
 
+function renderMenuControl(
+  props: MenuControlProps,
+  attrs: Record<string, unknown>,
+): JSX.Element {
+  return untrack(() => {
+    if (props.render) {
+      return props.render(
+        merge(attrs, {
+          get children() {
+            return props.children
+          },
+        }),
+      )
+    }
+    if (props.href) {
+      return (
+        <a
+          {...(attrs as JSX.AnchorHTMLAttributes<HTMLAnchorElement>)}
+          href={props.href}
+          target={props.target}
+          rel={props.rel}
+        >
+          {props.children}
+        </a>
+      )
+    }
+    return (
+      <button
+        type={props.type ?? 'button'}
+        {...(attrs as JSX.ButtonHTMLAttributes<HTMLButtonElement>)}
+      >
+        {props.children}
+      </button>
+    )
+  })
+}
+
 export type SidebarMenuButtonVariant = 'default' | 'outline'
 export type SidebarMenuButtonSize = 'default' | 'sm' | 'lg'
 
@@ -461,41 +508,21 @@
     'children',
   )
 
-  const sharedProps = (extra?: Record<string, unknown>) => ({
-    ...rest,
-    ...extra,
+  const look = {
     'data-slot': 'sidebar-menu-button',
-    'data-variant': props.variant ?? 'default',
-    'data-size': props.size ?? 'default',
-    'data-sidebar-active': props.isActive ? '' : undefined,
-  })
+    get 'data-variant'() {
+      return props.variant ?? 'default'
+    },
+    get 'data-size'() {
+      return props.size ?? 'default'
+    },
+    get 'data-sidebar-active'() {
+      return props.isActive ? '' : undefined
+    },
+  }
 
-  const renderControl = (extra?: Record<string, unknown>) => {
-    const merged = sharedProps(extra)
-    if (props.render) {
-      return props.render({ ...merged, children: props.children })
-    }
-    if (props.href) {
-      return (
-        <a
-          {...(merged as JSX.AnchorHTMLAttributes<HTMLAnchorElement>)}
-          href={props.href}
-          target={props.target}
-          rel={props.rel}
-        >
-          {props.children}
-        </a>
-      )
-    }
-    return (
-      <button
-        type={props.type ?? 'button'}
-        {...(merged as JSX.ButtonHTMLAttributes<HTMLButtonElement>)}
-      >
-        {props.children}
-      </button>
-    )
-  }
+  const renderControl = (controlProps: Record<string, unknown>) =>
+    renderMenuControl(props, merge(controlProps, look))
 
   const showTooltip = () =>
     Boolean(props.tooltip) &&
@@ -505,9 +532,10 @@
     sidebar!.collapsible() === 'icon'
 
   return (
-    <Show when={showTooltip()} fallback={renderControl()}>
+    <Show when={showTooltip()} fallback={renderControl(rest)}>
       <Tooltip>
         <TooltipTrigger
+          {...(rest as ComponentProps<typeof TooltipTrigger>)}
           render={(triggerProps) =>
             renderControl(triggerProps as unknown as Record<string, unknown>)
           }
@@ -531,11 +559,15 @@
 export function SidebarMenuAction(props: SidebarMenuActionProps) {
   const rest = omit(props, 'showOnHover', 'render', 'type')
 
-  const attrs = {
-    'data-slot': 'sidebar-menu-action',
-    'data-show-on-hover': props.showOnHover ? '' : undefined,
-    ...rest,
-  }
+  const attrs = merge(
+    {
+      'data-slot': 'sidebar-menu-action',
+      get 'data-show-on-hover'() {
+        return props.showOnHover ? '' : undefined
+      },
+    },
+    rest,
+  )
 
   if (props.render) {
     return props.render(attrs)
@@ -626,37 +658,20 @@
     'children',
   )
 
-  const shared = {
-    'data-slot': 'sidebar-menu-sub-button',
-    'data-size': props.size ?? 'md',
-    'data-sidebar-active': props.isActive ? '' : undefined,
-    ...rest,
-  }
-
-  if (props.render) {
-    return props.render({ ...shared, children: props.children })
-  }
-
-  if (props.href) {
-    return (
-      <a
-        {...(shared as JSX.AnchorHTMLAttributes<HTMLAnchorElement>)}
-        href={props.href}
-        target={props.target}
-        rel={props.rel}
-      >
-        {props.children}
-      </a>
-    )
-  }
-
-  return (
-    <button
-      type={props.type ?? 'button'}
-      {...(shared as JSX.ButtonHTMLAttributes<HTMLButtonElement>)}
-    >
-      {props.children}
-    </button>
+  return renderMenuControl(
+    props,
+    merge(
+      {
+        'data-slot': 'sidebar-menu-sub-button',
+        get 'data-size'() {
+          return props.size ?? 'md'
+        },
+        get 'data-sidebar-active'() {
+          return props.isActive ? '' : undefined
+        },
+      },
+      rest,
+    ),
   )
 }
 
--- a/src/components/ui/sidebar.css
+++ b/src/components/ui/sidebar.css
@@ -319,7 +319,8 @@
     overflow: hidden;
   }
 
-  [data-slot="sidebar-separator"] {
+  [data-slot="sidebar-separator"],
+  [data-slot="separator"][data-sidebar-separator] {
     margin: 4px 8px;
     width: auto;
     flex-shrink: 0;
--- a/registry/overrides/vue/sidebar.ts
+++ b/registry/overrides/vue/sidebar.ts
@@ -157,7 +157,7 @@
 export const SidebarSeparator = defineComponent({
   name: 'SidebarSeparator',
   setup(_, { attrs }) {
-    return () => h(Separator, { 'data-slot': 'sidebar-separator', decorative: true, ...attrs })
+    return () => h(Separator, { decorative: true, ...attrs, 'data-sidebar-separator': '' })
   },
 })
 
--- a/registry/overrides/react/sidebar.tsx
+++ b/registry/overrides/react/sidebar.tsx
@@ -299,7 +299,7 @@
 export type SidebarSeparatorProps = SeparatorProps
 
 export function SidebarSeparator(props: SidebarSeparatorProps) {
-  return <Separator data-slot="sidebar-separator" decorative {...props} />
+  return <Separator decorative {...props} data-sidebar-separator="" />
 }
 
 export type SidebarContentProps = HTMLAttributes<HTMLDivElement>
```

**Verify**: `pnpm test` → all pass, with no `STRICT_READ_UNTRACKED` warning in the output

**Verify**: `pnpm typecheck` → exit 0

### Step 3: Regenerate the registry

Run `pnpm registry:build`.

**Verify**: `git diff --name-only -- public/r | grep -v '/sidebar.json$'` → no output

**Verify**: `pnpm registry:types` → exit 0

### Step 4: Check the demo in a browser

Run `pnpm dev`, open http://localhost:3000/components/sidebar and use the first
example.

**Verify**, each by looking at the page:

- Click "Inbox": it highlights, and `document.activeElement.textContent.trim()`
  in the console is `Inbox`.
- Expand "Components" and click "Inputs": it highlights.
- Collapse the sidebar with the button in the demo's header, then click the
  "Overview" icon and expand again: "Overview" is highlighted.

If you have no browser, say so in your report. Do not claim this step.

## Test plan

Step 1's file. It covers clicks and class in both states, element identity and
focus, the sub-item highlight, live attributes on the action, and the separator
attribute.

## Done criteria

- [ ] `pnpm test`, `pnpm typecheck` and `pnpm registry:types` exit 0
- [ ] `grep -c 'data-slot="sidebar-separator" decorative' src/components/ui/sidebar.tsx registry/overrides/react/sidebar.tsx` prints `0` for both
- [ ] After committing, `pnpm registry:build && git diff --exit-code -- public/r` exits 0
- [ ] Only in-scope files changed

## STOP conditions

- Step 1 shows a different number of failures: the code or ui-sdk has changed.
- `git apply --check` fails.
- A fix seems to need a change in `sidebar-primitive.ts` or in ui-sdk.

## Maintenance notes

- In this file, never spread `props` or `rest` into a plain object. Use `merge`,
  with getters for computed attributes. In development, Solid logs
  `STRICT_READ_UNTRACKED` when this goes wrong.
- `render`, and whether `href` is set, are read once when the item mounts.
  Switching an item between link and button afterwards has no effect. A changed
  `href` value still updates.
- Separators will gain their intended 4px 8px margin, a visible change.
