import { execSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test, expect } from './fixtures'

// SEC-03: serve the production build with the exact CSP nginx sends
// (deploy/security-headers.conf) and fail on any CSP violation, so the policy
// cannot silently break the storefront. API paths are proxied to the E2E backend.
const here = path.dirname(fileURLToPath(import.meta.url))
const dist = path.resolve(here, '..', 'dist')
const confFile = path.resolve(here, '..', '..', 'deploy', 'security-headers.conf')
const API = { host: '127.0.0.1', port: 8018 }
const PORT = 5199

function cspFromNginx(): string {
  const conf = fs.readFileSync(confFile, 'utf8')
  const match = conf.match(/^add_header Content-Security-Policy "([^"]+)" always;/m)
  if (!match) throw new Error('No Content-Security-Policy in security-headers.conf')
  return match[1]
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.json': 'application/json', '.txt': 'text/plain',
}

let server: http.Server

test.beforeAll(async () => {
  if (!fs.existsSync(path.join(dist, 'index.html'))) execSync('npm run build', { cwd: path.resolve(here, '..'), stdio: 'inherit' })
  const csp = cspFromNginx()
  server = http.createServer((req, res) => {
    const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`)
    if (/^\/(api|staff|customer|media|checkout\/quote|up)(\/|$)/.test(url.pathname)) {
      const proxied = http.request({ ...API, path: req.url, method: req.method, headers: { ...req.headers, host: `${API.host}:${API.port}` } }, (upstream) => {
        res.writeHead(upstream.statusCode || 502, upstream.headers)
        upstream.pipe(res)
      })
      proxied.on('error', () => { res.writeHead(502); res.end() })
      req.pipe(proxied)
      return
    }
    let file = path.join(dist, decodeURIComponent(url.pathname))
    if (!file.startsWith(dist) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(dist, 'index.html')
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Content-Security-Policy': csp })
    fs.createReadStream(file).pipe(res)
  })
  await new Promise<void>((resolve) => server.listen(PORT, '127.0.0.1', resolve))
})

test.afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()))
})

for (const route of ['/', '/shop', '/product/training-tee', '/cart', '/checkout', '/login']) {
  test(`production build works under the nginx CSP: ${route}`, async ({ page }) => {
    const violations: string[] = []
    page.on('console', (msg) => { if (/Content Security Policy|Refused to/i.test(msg.text())) violations.push(msg.text()) })
    await page.goto(`http://127.0.0.1:${PORT}${route}`)
    await page.waitForLoadState('networkidle')
    await expect(page.locator('#app')).not.toBeEmpty()
    expect(violations, 'CSP violations').toEqual([])
  })
}
