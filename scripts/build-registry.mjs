#!/usr/bin/env node
/**
 * Builds shadcn-compatible registry JSON files from `registry.json` and the live
 * TypeScript/React source files in `packages/core/src` and `packages/react/src`.
 *
 * Output goes to `apps/playground/public/r/`:
 *   - registry.json
 *   - fraud-core.json
 *   - fraud-overlay.json
 *   - fraud-viewer.json
 *   - fraud-report.json
 *
 * Consumers can install via either:
 *   npx shadcn@latest add @holofin/fraud-report
 * or directly by URL (including local dev):
 *   npx shadcn@latest add http://localhost:4173/r/fraud-report.json
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, posix, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const MANIFEST_PATH = resolve(ROOT, 'registry.json')
const OUT_DIR = resolve(ROOT, 'apps/playground/public/r')
const ITEM_SCHEMA = 'https://ui.shadcn.com/schema/registry-item.json'
const REGISTRY_SCHEMA = 'https://ui.shadcn.com/schema/registry.json'

const VALID_TYPES = new Set([
  'registry:lib',
  'registry:block',
  'registry:component',
  'registry:ui',
  'registry:hook',
  'registry:theme',
  'registry:page',
  'registry:file',
  'registry:style',
  'registry:base',
  'registry:font',
  'registry:item'
])

function relativeImportPath (fromTarget, toTarget) {
  let rel = posix.relative(posix.dirname(fromTarget), toTarget)
  if (!rel.startsWith('.')) rel = `./${rel}`
  return rel.replace(/\.tsx?$/, '')
}

function rewriteImports (content, targetPath) {
  if (!targetPath.endsWith('.ts') && !targetPath.endsWith('.tsx')) {
    return content
  }

  const coreRel = relativeImportPath(targetPath, 'components/holofin-fraud/lib/index.ts')

  // 1. Rewrite `@holofin/fraud-core` imports to vendored relative path.
  let out = content.replace(
    /(from\s+["'])@holofin\/fraud-core(["'])/g,
    `$1${coreRel}$2`
  )

  // 2. Strip `.js` extension from relative imports for universal Next.js/Vite/TS compatibility.
  out = out.replace(
    /(from\s+["'])(\.\.?\/[^"']+)\.js(["'])/g,
    '$1$2$3'
  )

  // 3. Add `"use client"` directive to React files for Next.js App Router compatibility.
  const isReactFile =
    targetPath.endsWith('.tsx') ||
    targetPath === 'components/holofin-fraud/index.ts'
  if (isReactFile && !out.startsWith('"use client"') && !out.startsWith("'use client'")) {
    out = `"use client";\n\n${out}`
  }

  return out
}

function resolveItemFiles (item, byName, seen = new Set()) {
  if (seen.has(item.name)) return []
  seen.add(item.name)

  const files = []
  for (const parentName of item.include ?? []) {
    const parent = byName.get(parentName)
    if (!parent) {
      throw new Error(`Registry item "${item.name}" includes unknown item "${parentName}".`)
    }
    files.push(...resolveItemFiles(parent, byName, seen))
  }
  for (const f of item.files ?? []) {
    files.push(f)
  }
  // Deduplicate by target path preserving order.
  const deduped = []
  const seenTargets = new Set()
  for (const f of files) {
    if (seenTargets.has(f.target)) continue
    seenTargets.add(f.target)
    deduped.push(f)
  }
  return deduped
}

function resolveItemDeps (item, byName, seen = new Set()) {
  if (seen.has(item.name)) return []
  seen.add(item.name)

  const deps = new Set()
  for (const parentName of item.include ?? []) {
    const parent = byName.get(parentName)
    if (parent) {
      for (const d of resolveItemDeps(parent, byName, seen)) deps.add(d)
    }
  }
  for (const d of item.dependencies ?? []) deps.add(d)
  return Array.from(deps)
}

function validateItem (built) {
  if (!built.name || typeof built.name !== 'string') {
    throw new Error('Invalid registry item: missing name')
  }
  if (!VALID_TYPES.has(built.type)) {
    throw new Error(`Invalid registry item "${built.name}": unsupported type "${built.type}"`)
  }
  if (!Array.isArray(built.files) || built.files.length === 0) {
    throw new Error(`Invalid registry item "${built.name}": must contain at least one file`)
  }
  for (const f of built.files) {
    if (!f.path || !f.type || !f.target || typeof f.content !== 'string' || !f.content.trim()) {
      throw new Error(`Invalid file entry in "${built.name}": ${JSON.stringify(f.path)}`)
    }
    if (!VALID_TYPES.has(f.type)) {
      throw new Error(`Invalid file type "${f.type}" in "${built.name}"`)
    }
    if (f.content.includes('@holofin/fraud-core')) {
      throw new Error(
        `Unrewritten @holofin/fraud-core import left in "${built.name}" -> "${f.target}"`
      )
    }
  }
}

function main () {
  const validateOnly = process.argv.includes('--validate')
  const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'))
  const byName = new Map(manifest.items.map((i) => [i.name, i]))

  if (!validateOnly) {
    mkdirSync(OUT_DIR, { recursive: true })
  }

  const indexItems = []

  for (const rawItem of manifest.items) {
    const resolvedFiles = resolveItemFiles(rawItem, byName)
    const deps = resolveItemDeps(rawItem, byName)

    const files = resolvedFiles.map((f) => {
      const absSource = resolve(ROOT, f.source)
      const rawContent = readFileSync(absSource, 'utf8')
      const content = rewriteImports(rawContent, f.target)
      return {
        path: f.target,
        type: f.type,
        target: f.target,
        content
      }
    })

    const builtItem = {
      $schema: ITEM_SCHEMA,
      name: rawItem.name,
      type: rawItem.type,
      title: rawItem.title,
      description: rawItem.description,
      ...(rawItem.author ? { author: rawItem.author } : {}),
      ...(deps.length > 0 ? { dependencies: deps } : {}),
      files
    }

    validateItem(builtItem)

    indexItems.push({
      name: rawItem.name,
      type: rawItem.type,
      title: rawItem.title,
      description: rawItem.description,
      ...(deps.length > 0 ? { dependencies: deps } : {}),
      files: files.map(({ path, type, target }) => ({ path, type, target }))
    })

    if (!validateOnly) {
      writeFileSync(
        resolve(OUT_DIR, `${rawItem.name}.json`),
        `${JSON.stringify(builtItem, null, 2)}\n`
      )
    }
  }

  const publicIndex = {
    $schema: REGISTRY_SCHEMA,
    name: manifest.name,
    homepage: manifest.homepage,
    items: indexItems
  }

  if (!validateOnly) {
    writeFileSync(
      resolve(OUT_DIR, 'registry.json'),
      `${JSON.stringify(publicIndex, null, 2)}\n`
    )
    console.log(
      `[registry:build] Wrote ${indexItems.length} registry items + registry.json to apps/playground/public/r/`
    )
  } else {
    console.log(`[registry:validate] Validated ${indexItems.length} shadcn registry items cleanly.`)
  }
}

main()
