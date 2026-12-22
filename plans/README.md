# Implementation Plans

Written by the improve skill on 2026-12-21 against commit `dbc7579` plus ui-sdk
`0.1.0-beta.26`. Each executor: read the whole plan before starting, honor its
STOP conditions, and update your row when done.

**Before starting**: the ui-sdk update (`package.json`, `pnpm-lock.yaml`,
`pnpm-workspace.yaml`) and this folder must be committed. A worktree created
without them starts from beta.10.

## Execution order & status

| Plan | Title | Priority | Effort | Depends on | Status |
|---|---|---|---|---|---|
| [001](001-remove-nonexistent-cli-command.md) | Chart cards show an install command that works | P1 | S | none | DONE |
| [002](002-verification-baseline.md) | One command and CI tell you when Kitsaas is broken | P1 | M | none | DONE |
| [003](003-fix-react-registry.md) | Every published React component typechecks and renders | P1 | M | 002 | DONE |
| [004](004-fix-sidebar-items.md) | Sidebar items keep their clicks, focus and highlight | P1 | S | 002, 003 | DONE |
| [005](005-document-project-setup.md) | The site tells people how to set up a project | P2 | S | 001 | DONE |

Status values: TODO | IN PROGRESS | DONE | BLOCKED (one-line reason) | REJECTED (one-line reason)

## Dependency notes

- 003 needs 002's registry type check to prove its fix.
- 004 needs 002's test setup, and edits the same React sidebar file as 003.
- 005 edits the same docs files as 001.
- 001 and 002 can run at the same time.

## Found but not planned

- Svelte and web components lose styling props such as `variant`
  (`generateSvelteSource` and `generateWebSource` in `scripts/build-registry.mjs`).
  About 36 Svelte components are affected.
- Copyable examples: 57 chart cards share 13 snippets, and many component
  examples use names they do not define (`src/docs/sources.ts`).
- Every route loads in one 1.67 MB chunk, 506 KB compressed (`src/router.tsx`).
  Hashed assets are served with `max-age=0`.
- `invalid` is not announced on Select, Listbox, Date Input and Time Input.
  Input, Textarea, Checkbox, Switch and Radio override a caller's `aria-invalid`.
- Every page is titled "kitsaas", and unknown URLs return 200 with HTML.
- `ChartSparkbar` distorts values below 1, draws zero like a small value, and
  makes every bar a tab stop (`src/components/ui/chart.tsx:310`).
- `SidebarMenuAction` inside a `MenuTrigger` loses its styles, because the
  trigger replaces its `data-slot`. In the sidebar demo, project rows are 50px
  tall instead of 28px and their badges sit below the name
  (`src/components/ui/sidebar.css:628`).
- Sidebar: the mobile drawer ignores most props, the `mod+b` listener is
  hand-written rather than ui-sdk's `useShortcut`, and `storageKey` may mismatch
  server-rendered HTML (not reproduced).
- Site: a dead "R" button in the header, no main nav on phones, a duplicate
  `#usage` id on the Card page, and an unused `shiki` dependency.

## Considered and rejected

- `pnpm audit` findings in `ws` and `postcss-selector-parser`: build tools only,
  not shipped to visitors.
- Stale committed registry output: regenerating it gave identical files.
