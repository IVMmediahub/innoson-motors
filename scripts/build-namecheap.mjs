#!/usr/bin/env node
// Builds an upload-ready zip for Namecheap cPanel "Setup Node.js App".
//
// Run on Linux (the image library inside must match the server):
//   pnpm install --frozen-lockfile --config.node-linker=hoisted
//   DATABASE_URL=... PAYLOAD_SECRET=... node scripts/build-namecheap.mjs
//
// Output: dist/namecheap/innoson-app/ and dist/namecheap/innoson-app.zip
// Startup file in cPanel: app.cjs
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const out = path.join(root, 'dist/namecheap')
const app = path.join(out, 'innoson-app')
const run = (cmd, env = {}) => execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...env } })

if (process.platform !== 'linux') {
  console.error('Build this on Linux: the image library (sharp) must match the Namecheap server.')
  process.exit(1)
}

// 1. Build. NEXT_PUBLIC_SERVER_URL is left out so the value set in cPanel is used at runtime.
const buildEnv = { BUILD_TARGET: 'standalone' }
delete process.env.NEXT_PUBLIC_SERVER_URL
run('npx next build --webpack', buildEnv)

const standalone = path.join(root, '.next/standalone')
if (fs.readdirSync(path.join(standalone, 'node_modules'), { withFileTypes: true }).some((d) => d.isSymbolicLink())) {
  console.error('node_modules contains links. Reinstall with: pnpm install --config.node-linker=hoisted')
  process.exit(1)
}

// 2. Assemble: server + static files + public folder.
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(out, { recursive: true })
fs.cpSync(standalone, app, { recursive: true })
fs.cpSync(path.join(root, '.next/static'), path.join(app, '.next/static'), { recursive: true })
fs.cpSync(path.join(root, 'public'), path.join(app, 'public'), { recursive: true })

// 3. Drop pages saved during the build for routes that refresh every minute,
//    so the first visit after a restart is built from the live database.
const manifest = JSON.parse(fs.readFileSync(path.join(app, '.next/prerender-manifest.json'), 'utf8'))
let dropped = 0
for (const [route, info] of Object.entries(manifest.routes)) {
  if (!info.initialRevalidateSeconds) continue
  const stem = path.join(app, '.next/server/app', route === '/' ? 'index' : route)
  for (const ext of ['.html', '.rsc', '.meta', '.body', '.segments']) {
    if (fs.existsSync(stem + ext)) {
      fs.rmSync(stem + ext, { recursive: true, force: true })
      dropped++
    }
  }
}
console.log(`Removed ${dropped} build-time page copies`)

// 4. Passenger startup file (CommonJS) that starts the ES-module server.
fs.writeFileSync(
  path.join(app, 'app.cjs'),
  `// Startup file for cPanel "Setup Node.js App" (Phusion Passenger).
import('./server.js').catch((err) => {
  console.error('Failed to start the website:', err)
  process.exit(1)
})
`,
)

// 5. Zip (contents at the top level, so it extracts straight into the app folder).
run(`cd "${app}" && zip -qr -X ../innoson-app.zip . -x '*.DS_Store'`)
console.log(`Done: ${path.join(out, 'innoson-app.zip')}`)
