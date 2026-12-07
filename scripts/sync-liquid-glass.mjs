// Reinstalls Liquid Glass UI verbatim from its shadcn registry.
// `npx shadcn add` strips each file's license header and 'use client' line, and the kit
// asks for its files byte for byte, so this writes every file exactly as the registry serves it.
// Files the kit has deleted upstream are not removed: check `git status` afterwards.
//
// Usage: npm run glass:sync [registry-item-url]
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const url = process.argv[2] ?? 'https://liquidglass.onemorethink.dev/r/liquid-glass.json'
const res = await fetch(url)
if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
const item = await res.json()

const src = path.resolve(import.meta.dirname, '..', 'src')
const kit = path.join(src, 'components', 'liquid-glass') + path.sep
for (const file of item.files) {
  const target = path.resolve(src, file.target)
  if (!target.startsWith(kit)) throw new Error(`Refusing to write outside src/components/liquid-glass/: ${file.target}`)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, file.content)
}

console.log(`Wrote ${item.files.length} files to src/components/liquid-glass/.`)
console.log('Packages the registry asks for (install with npm install --save-exact):')
for (const dep of item.dependencies ?? []) console.log(`  ${dep}`)
console.log('Review `git diff src/components/liquid-glass` before keeping the update.')
