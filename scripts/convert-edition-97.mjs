#!/usr/bin/env node
/**
 * Edition #97 — "Quality and Authenticity in the AI Age" image conversion.
 * Essay-only edition: a single hero, supplied by Mike as an image file.
 *
 * Usage: node scripts/convert-edition-97.mjs <path-to-source-image>
 */
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const src = process.argv[2]
if (!src) { console.error('Usage: node scripts/convert-edition-97.mjs <source-image>'); process.exit(1) }

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public/newsletters/edition-97')
mkdirSync(OUT, { recursive: true })

const info = await sharp(src)
  .rotate()
  .flatten({ background: '#ffffff' })
  .resize({ width: 1600, withoutEnlargement: true })
  .webp({ quality: 78 })
  .toFile(join(OUT, 'quality-and-authenticity.webp'))
console.log(`quality-and-authenticity.webp ${info.width}x${info.height} ${Math.round(info.size / 1024)} KB`)
