import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'

import { extractComponentMeta } from '../src/docs/component-meta'

const MODULE_ID = 'virtual:component-docs'
const RESOLVED_ID = `\0${MODULE_ID}`

export function componentDocs(): Plugin {
  let root = process.cwd()

  return {
    name: 'kitsaas:component-docs',
    configResolved(config) {
      root = config.root
    },
    resolveId(id) {
      return id === MODULE_ID ? RESOLVED_ID : undefined
    },
    load(id) {
      if (id !== RESOLVED_ID) return

      const read = (file: string) => {
        const filePath = path.join(root, file)
        if (!fs.existsSync(filePath)) return null
        this.addWatchFile(filePath)
        return fs.readFileSync(filePath, 'utf8')
      }
      const slugs = fs
        .readdirSync(path.join(root, 'src/routes/components/demos'))
        .filter((name) => name.endsWith('.tsx'))
        .map((name) => name.slice(0, -'.tsx'.length))
      const docs = Object.fromEntries(
        slugs.map((slug) => [
          slug,
          extractComponentMeta(
            read(`src/components/ui/${slug}.tsx`),
            read(`src/components/ui/${slug}.css`),
            slug,
            read(`src/routes/components/demos/${slug}.tsx`),
          ),
        ]),
      )
      return `export const componentDocs = JSON.parse(${JSON.stringify(JSON.stringify(docs))})`
    },
  }
}
