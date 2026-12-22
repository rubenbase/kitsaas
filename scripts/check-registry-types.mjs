#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const REGISTRY_DIR = path.join(ROOT, 'public/r')
const WORK_DIR = path.join(ROOT, '.registry-types')
const KNOWN_ERRORS_PATH = path.join(ROOT, 'registry/known-type-errors.json')
const FRAMEWORKS = ['react', 'vue', 'svelte', 'web']

const COMPILER_OPTIONS = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  lib: ['lib.es2023.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
  types: [],
  strict: true,
  noEmit: true,
  skipLibCheck: true,
}

function extractFramework(framework) {
  const source = path.join(REGISTRY_DIR, framework)
  const target = path.join(WORK_DIR, framework)
  const written = []
  for (const name of fs.readdirSync(source).sort()) {
    if (name === 'registry.json' || name === 'theme.json') continue
    const item = JSON.parse(fs.readFileSync(path.join(source, name), 'utf8'))
    for (const file of item.files) {
      const filePath = path.join(target, file.target)
      fs.mkdirSync(path.dirname(filePath), { recursive: true })
      fs.writeFileSync(filePath, file.content)
      if (/\.tsx?$/.test(filePath)) written.push(filePath)
    }
  }
  const cssTypes = path.join(target, 'css.d.ts')
  fs.writeFileSync(cssTypes, "declare module '*.css'\n")
  return [...written, cssTypes]
}

function diagnosticsByFile(framework) {
  const program = ts.createProgram(extractFramework(framework), COMPILER_OPTIONS)
  const byFile = new Map()
  for (const diagnostic of ts.getPreEmitDiagnostics(program)) {
    const file = diagnostic.file
      ? `${framework}/${path.basename(diagnostic.file.fileName)}`
      : `${framework}/(global)`
    const line = diagnostic.file
      ? diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start).line + 1
      : 0
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ')
    const entry = `  ${file}:${line} TS${diagnostic.code} ${message.slice(0, 200)}`
    byFile.set(file, [...(byFile.get(file) ?? []), entry])
  }
  return byFile
}

fs.rmSync(WORK_DIR, { recursive: true, force: true })
const known = new Set(JSON.parse(fs.readFileSync(KNOWN_ERRORS_PATH, 'utf8')))
const failing = new Map(
  FRAMEWORKS.flatMap((framework) => [...diagnosticsByFile(framework)]),
)
const unexpected = [...failing].filter(([file]) => !known.has(file))
const fixed = [...known].filter((file) => !failing.has(file))

for (const [, entries] of unexpected) console.error(entries.join('\n'))
if (unexpected.length > 0) {
  console.error(
    `${unexpected.length} published registry files have type errors. People who install them get broken code. Fix: correct scripts/build-registry.mjs or registry/overrides, then run pnpm registry:build.`,
  )
}
if (fixed.length > 0) {
  console.error(
    `${fixed.length} files in registry/known-type-errors.json now typecheck: ${fixed.join(', ')}. The list must only name broken files. Fix: remove them from the list.`,
  )
}
if (unexpected.length > 0 || fixed.length > 0) process.exit(1)
console.log(
  `Registry types OK: ${FRAMEWORKS.join(', ')} (${known.size} known failures).`,
)
