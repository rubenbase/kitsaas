# Plan 001: Chart cards show an install command that works

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving on. If
> anything in "STOP conditions" occurs, stop and report; do not improvise. When
> done, update this plan's row in `plans/README.md`, unless a reviewer told you
> they maintain the index.
>
> **Drift check (run first)**: `git diff --stat dbc7579..HEAD -- src/docs src/routes/components/index.tsx src/routes/charts/chart-page.tsx`
> If any of these files changed, compare the excerpts below with the live code.
> On a mismatch, STOP.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: security
- **Planned at**: commit `dbc7579`, 2026-12-21

## Why this matters

Every chart card on kitsaas.com has a "View Code" sheet that tells visitors to
run `pnpm dlx kitsaas add <chart-id>`. No npm package named `kitsaas` exists
(`npm view kitsaas` returned 404 on 2026-12-21), so the command fails. Worse,
anyone could register that name and run code on the machine of every visitor who
copies the command. The site must only show commands Kitsaas controls.

The registry has one chart item per framework, `chart.json`: the Chart wrapper
and its CSS. It has no item per chart card. So the correct command installs the
wrapper, and the visitor copies the card's own code from the sheet.

## Current state

Kitsaas is a Vite + Solid 2 docs site for a shadcn-style component registry.

- `src/docs/primitives/doc-chart-card.tsx`: the chart card and its code sheet.
  Lines 110-115:

  ```tsx
  <div class="mb-5">
    <p class="mb-2 text-[11.5px] uppercase tracking-[0.06em] text-faint">
      CLI
    </p>
    <DocInstallTerminal exec={`kitsaas add ${props.id}`} />
  </div>
  ```

- `src/docs/preferences.ts`: package manager and framework preferences.
  `useTargetFramework()` returns `[framework, setFramework]`, where `framework`
  is an accessor. `formatExecCommand` is the last function in the file.
- `src/docs/index.ts`: the barrel file that re-exports `./preferences`.
- `src/docs/primitives/doc-terminal.tsx:34`: a prop comment that uses
  `'kitsaas add select'` as its example.
- The correct command is already written by hand in two places:

  ```tsx
  // src/routes/components/index.tsx:319
  exec={`shadcn@latest add https://kitsaas.com/r/${framework()}/${props.entry.slug}.json`}
  // src/routes/charts/chart-page.tsx:191
  exec={`shadcn@latest add https://kitsaas.com/r/${framework()}/chart.json`}
  ```

Conventions: Solid 2, so `class` rather than `className`, and accessors are
called (`framework()`). Files in `src/docs` and `src/routes` use single quotes
and no semicolons. Do not add code comments.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Install | `pnpm install --frozen-lockfile` | exit 0 |
| Typecheck `src` | `pnpm exec tsc --noEmit \| grep '^src'` | no output |
| Build | `pnpm build` | exit 0 |

Plain `pnpm typecheck` reports about 196 errors under `registry/overrides`
until plan 002 lands. They are not yours. Only errors under `src` matter here.

## Scope

**In scope**:

- `src/docs/preferences.ts`
- `src/docs/index.ts`
- `src/docs/primitives/doc-chart-card.tsx`
- `src/docs/primitives/doc-terminal.tsx` (the comment on line 34 only)
- `src/routes/components/index.tsx` (line 319 and its import)
- `src/routes/charts/chart-page.tsx` (line 191 and its import)

**Out of scope**:

- `scripts/build-registry.mjs` and `public/r`: adding one registry item per
  chart is a separate feature.
- The chart snippets themselves (`src/routes/charts/chart-visuals*.tsx`).

## Git workflow

- Branch: `advisor/001-remove-nonexistent-cli-command`
- Commit style is a plain imperative sentence, for example
  `Hide dev-only sections in production and deploy to kitsaas.com`.
- Do not push or open a PR unless the operator told you to.

## Steps

### Step 1: Add one helper that builds the registry command

Append to `src/docs/preferences.ts`:

```ts
export function formatRegistryAdd(
  framework: TargetFramework,
  slug: string,
): string {
  return `shadcn@latest add https://kitsaas.com/r/${framework}/${slug}.json`
}
```

Add `formatRegistryAdd` to the `./preferences` export list in
`src/docs/index.ts`, after `formatInstallCommand`.

**Verify**: `grep -c formatRegistryAdd src/docs/preferences.ts src/docs/index.ts` → `1` for each file

### Step 2: Use it in the two places that already show the right command

- `src/routes/components/index.tsx`: `exec={formatRegistryAdd(framework(), props.entry.slug)}`
- `src/routes/charts/chart-page.tsx`: `exec={formatRegistryAdd(framework(), 'chart')}`

Import it from `'#/docs'` in both, in the existing import lists.

**Verify**: `pnpm exec tsc --noEmit | grep '^src'` → no output

### Step 3: Fix the chart card

In `src/docs/primitives/doc-chart-card.tsx`:

1. Add `import { formatRegistryAdd, useTargetFramework } from '../preferences'`
   after the `#/components/icons` import.
2. Make `const [framework] = useTargetFramework()` the first line of
   `DocChartCard`.
3. Replace the block shown under "Current state" with:

   ```tsx
   <div class="mb-5">
     <p class="mb-2 text-[11.5px] uppercase tracking-[0.06em] text-faint">
       Install the Chart wrapper
     </p>
     <DocInstallTerminal exec={formatRegistryAdd(framework(), 'chart')} />
   </div>
   ```

In `src/docs/primitives/doc-terminal.tsx:34`, change the example in the comment
from `'kitsaas add select'` to `'shadcn@latest add <url>'`.

**Verify**: `grep -rn "kitsaas add" src` → no output

### Step 4: Check the built output

**Verify**: `pnpm build` → exit 0, then `grep -rlE "kitsaas add" dist/assets | wc -l` → `0`

## Test plan

No new automated test. The change is text, and the `grep` in the done criteria
covers the regression.

## Done criteria

- [ ] `grep -rn "kitsaas add" src` returns nothing
- [ ] `grep -rn "shadcn@latest add https" src` returns exactly one line, in `src/docs/preferences.ts`
- [ ] `pnpm exec tsc --noEmit | grep '^src'` returns nothing
- [ ] `pnpm build` exits 0
- [ ] `git status --short` shows only in-scope files and `plans/README.md`

## STOP conditions

- `npm view kitsaas version` now returns a version. Report it: the name has been
  registered, and the operator needs to know by whom.
- A `kitsaas` CLI has been added to this repo since the plan was written.

## Maintenance notes

- The operator should consider reserving the `kitsaas` npm name, because the old
  command was live and may have been copied. That needs their npm account.
- If chart cards later become registry items, change only the slug passed to
  `formatRegistryAdd` in `doc-chart-card.tsx`.
