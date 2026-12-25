// Serves the production build under its real base path and drives installed Chrome.
import { chromium } from 'playwright-core'
import { preview } from 'vite'

export const base = process.env.BASE_PATH ?? '/orevane/'

export async function open() {
  const server = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'silent' })
  const origin = `http://127.0.0.1:${server.httpServer.address().port}${base}`
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'chrome' })
  const page = async (options = {}) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', ...options })
    const p = await context.newPage()
    p.problems = []
    p.on('console', (m) => m.type() === 'error' && p.problems.push(m.text()))
    p.on('pageerror', (e) => p.problems.push(String(e)))
    p.on('response', (r) => r.status() >= 400 && p.problems.push(`${r.status()} ${r.url()}`))
    return p
  }
  return { origin, page, close: async () => { await browser.close(); await server.close() } }
}
