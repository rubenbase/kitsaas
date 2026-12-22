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
