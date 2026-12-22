# Plan 005: The site tells people how to set up a project before `add`

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving on. If
> anything in "STOP conditions" occurs, stop and report; do not improvise. When
> done, update this plan's row in `plans/README.md`, unless a reviewer told you
> they maintain the index.
>
> **Drift check (run first)**: `git diff --stat dbc7579..HEAD -- src/docs/preferences.ts src/docs/index.ts src/routes/components/index.tsx src/styles.css index.html`
> Plan 001 changes the first three (it adds `formatRegistryAdd`); that is
> expected. If the excerpts below no longer match for another reason, STOP.

## Status

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: plans/001-remove-nonexistent-cli-command.md (same files)
- **Category**: docs
- **Planned at**: commit `dbc7579`, 2026-12-21

## Why this matters

Component pages show one command, `shadcn@latest add https://kitsaas.com/r/...`.
Running it in a fresh Vite + Solid 2 project on 2026-12-21 showed what is
missing:

1. Without a `components.json`, the CLI asks to create one and installs nothing.
2. With one, it writes `src/theme.css`, `src/components/ui/button.tsx` and
   `button.css`, but does **not** import `theme.css` anywhere. Every `--v2-*`
   color token is then undefined, so components render without their colors.
3. Dark mode reads a `data-color-scheme` attribute that nothing sets.

The site mentions none of this. A new user's first component looks broken.

## Current state

- `src/routes/components/index.tsx`: `ComponentsIndex` renders the page at
  `/components`. Its first section is:

  ```tsx
  <DocSection
    title="Installation"
    description="Install @ui-sdk/solid and @ui-sdk/core to power keyboard navigation, focus management, top-layer overlays, and ARIA wiring."
  >
    <DocInstallTerminal packages={['@ui-sdk/solid', '@ui-sdk/core']} />
  </DocSection>
  ```

  `ComponentDetailPage`, in the same file, renders each component page. Its
  section `<DocSection title="Installation">` holds `Tabs` with a "Registry"
  and a "Package" tab. The registry tab panel contains a `DocInstallTerminal`.
- `src/docs/preferences.ts`: `formatComponentsJson(framework, origin)` is
  exported but never used, and returns only a `registries` key, which is not
  enough for the CLI.
- `src/styles.css`, the site's own working setup, starts with:

  ```css
  @layer ui-sdk;

  @import "@fontsource-variable/inter";
  @import "tailwindcss";
  @import "./theme.css";
  ```

- `index.html` sets `data-color-scheme` in an inline script before first paint.
- `DocSection` takes `title`, `description` and `id`. `DocCodeBlock` takes
  `title`, `lang` and `code`. `CodeLanguage` is
  `'tsx' | 'ts' | 'css' | 'bash' | 'text'`; there is no `json` or `html`, so use
  `text` for those. `DocCallout` takes `children`. All come from `#/docs`.

Conventions: Solid 2 (`class`, not `className`), single quotes, no semicolons,
no new code comments. Copy is short and direct, in the second person.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Install | `pnpm install --frozen-lockfile` | exit 0 |
| Typecheck `src` | `pnpm exec tsc --noEmit \| grep '^src'` | no output |
| Build | `pnpm build` | exit 0 |
| Dev server | `pnpm dev` | serves http://localhost:3000 |

## Scope

**In scope**:

- `src/docs/preferences.ts`, `src/docs/index.ts` (remove `formatComponentsJson`)
- `src/routes/components/setup-section.tsx` (create)
- `src/routes/components/index.tsx`

**Out of scope**:

- `scripts/build-registry.mjs`. Making the registry add the import itself, for
  example with the shadcn schema's `css` field, is a good follow-up but needs
  testing in all five frameworks.
- `src/theme.css`, `src/styles.css`, `index.html`: these are the reference.

## Git workflow

- Branch: `advisor/005-document-project-setup`
- Commit style: a plain imperative sentence.
- Do not push or open a PR unless the operator told you to.

## Steps

### Step 1: Create the setup section

Create `src/routes/components/setup-section.tsx`:

```tsx
import { DocCodeBlock, DocSection } from '#/docs'

const COMPONENTS_JSON = `{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/styles.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "ui": "@/components/ui",
    "utils": "@/lib/utils",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}`

const TSCONFIG_PATHS = `{
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] }
  }
}`

const STYLES_CSS = `@layer ui-sdk;

@import "tailwindcss";
@import "./theme.css";`

const COLOR_SCHEME_SCRIPT = `<script>
  const query = window.matchMedia('(prefers-color-scheme: dark)')
  const apply = () => {
    document.documentElement.dataset.colorScheme = query.matches ? 'dark' : 'light'
  }
  apply()
  query.addEventListener('change', apply)
</script>`

export function SetupSection() {
  return (
    <DocSection
      title="Set up your project"
      id="setup"
      description="Do this once, before you add your first component. Kitsaas needs Tailwind CSS v4."
    >
      <div class="flex flex-col gap-5">
        <div>
          <p class="mb-2 text-[13px] text-muted">
            1. Create components.json in your project root, so the shadcn CLI
            knows where files go.
          </p>
          <DocCodeBlock title="components.json" lang="text" code={COMPONENTS_JSON} />
        </div>
        <div>
          <p class="mb-2 text-[13px] text-muted">
            2. Point the @ alias at your source folder. With Vite 8, also set
            resolve.tsconfigPaths to true in vite.config.ts.
          </p>
          <DocCodeBlock title="tsconfig.json" lang="text" code={TSCONFIG_PATHS} />
        </div>
        <div>
          <p class="mb-2 text-[13px] text-muted">
            3. Add a component. The first one also creates src/theme.css. Import
            it after Tailwind, or components render without their colors.
          </p>
          <DocCodeBlock title="src/styles.css" lang="css" code={STYLES_CSS} />
        </div>
        <div>
          <p class="mb-2 text-[13px] text-muted">
            4. For dark mode, set data-color-scheme in the head of your HTML.
            This script follows the visitor's system setting.
          </p>
          <DocCodeBlock title="index.html" lang="text" code={COLOR_SCHEME_SCRIPT} />
        </div>
      </div>
    </DocSection>
  )
}
```

**Verify**: `pnpm exec tsc --noEmit | grep '^src'` → no output

### Step 2: Show it on the overview page

In `ComponentsIndex`, replace the whole "Installation" `DocSection` quoted under
"Current state" with `<SetupSection />`. The CLI installs the ui-sdk packages
itself, so the old instruction is redundant. Import it with
`import { SetupSection } from './setup-section'`.

**Verify**: `grep -c "<SetupSection />" src/routes/components/index.tsx` → `1`

### Step 3: Point component pages to it

In `ComponentDetailPage`, inside `<TabsPanel value="registry" class="pt-3">`,
add this after the `DocInstallTerminal`:

```tsx
<p class="mt-2 text-[12px] text-faint">
  First component?{' '}
  <a
    href="/components#setup"
    class="text-foreground underline underline-offset-2"
  >
    Set up your project
  </a>{' '}
  first.
</p>
```

**Verify**: `grep -c 'href="/components#setup"' src/routes/components/index.tsx` → `1`

### Step 4: Delete the unused helper

Remove `formatComponentsJson` from `src/docs/preferences.ts` and
`src/docs/index.ts`.

**Verify**: `grep -rn formatComponentsJson src` → no output

### Step 5: Check it in a browser

Run `pnpm dev`. Open http://localhost:3000/components/button and click "Set up
your project".

**Verify**: the page is `/components`, and in the console
`document.querySelectorAll('#setup').length` → `1` and
`Math.abs(document.querySelector('#setup').getBoundingClientRect().top) < 400` → `true`

If the page does not scroll to the section, STOP and report. Do not write a
scroll handler.

## Test plan

No unit test, since the change is copy. If you have network access, prove the
instructions by following them: in an empty Vite + Solid 2 folder outside this
repo, create the files from steps 1 to 3 of the page, run
`npx shadcn@latest add https://kitsaas.com/r/solid/button.json`, and confirm
`src/theme.css` and `src/components/ui/button.tsx` exist.

## Done criteria

- [ ] `pnpm exec tsc --noEmit | grep '^src'` returns nothing
- [ ] `pnpm build` exits 0
- [ ] `grep -rn formatComponentsJson src` returns nothing
- [ ] `/components` contains exactly one element with id `setup`
- [ ] Only in-scope files changed

## STOP conditions

- `src/theme.css` is no longer what the registry writes to a user's project.
  Check `target: '~/src/theme.css'` in `scripts/build-registry.mjs`.
- The link from a component page does not scroll to the section.

## Maintenance notes

- The `components.json` above was tested with the Solid registry only. The other
  frameworks use the same file layout, but were not run through the CLI.
- If the registry later imports `theme.css` itself, delete item 3's second half.
- The typeface is Inter. The site loads it from `@fontsource-variable/inter`;
  without it, components fall back to the system font. That is left out on
  purpose, because it is optional.
