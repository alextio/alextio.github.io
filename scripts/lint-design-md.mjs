#!/usr/bin/env node
// Lint DESIGN.md with @google/design.md. Errors fail; warnings don't.
// We read the CLI's JSON so the output stays short.
//
// Usage: node scripts/lint-design-md.mjs [--quiet-warnings] [FILE] [DISPLAY_NAME]
//   --quiet-warnings  list errors only; warnings appear just in the summary count
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const args = process.argv.slice(2)
const quietWarnings = args.includes('--quiet-warnings')
const [file = 'DESIGN.md', displayName] = args.filter((a) => a !== '--quiet-warnings')
const bin = fileURLToPath(new URL('../node_modules/.bin/design.md', import.meta.url))

const res = spawnSync(bin, ['lint', '--format=json', file], {
  stdio: ['inherit', 'pipe', 'inherit'],
  encoding: 'utf8',
})

let report
try {
  report = JSON.parse(res.stdout)
} catch {
  process.stderr.write(res.stdout)
  console.error(`design.md lint did not return JSON (exit ${res.status})`)
  process.exit(1)
}

const label = displayName ?? file
const listed = quietWarnings ? ['error'] : ['error', 'warning']
const problems = report.findings.filter((f) => listed.includes(f.severity))
for (const f of problems) {
  console.error(`${f.severity.toUpperCase()} ${f.path ?? ''} ${f.message} [${f.rule}]`.replace(/\s+/g, ' '))
}
const { errors, warnings } = report.summary
console.error(`${label}: ${errors} error(s), ${warnings} warning(s)`)
process.exit(errors ? 1 : 0)
