import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { open } from './browser.mjs'

let site
before(async () => { site = await open() })
after(() => site.close())
const routes = ['', 'collection/', 'collection/still-jacket/', 'collection/nocturne-bag/', 'collection/cologne-glacial/', 'lookbook/', 'maison/', 'parfums/']

for (const [width, height] of [[1440, 900], [768, 1024], [1024, 768], [1920, 1080], [390, 844], [320, 640]]) {
  test(`${width}px: no overflow, broken images, tiny controls or console errors`, async () => {
    const p = await site.page({ viewport: { width, height } })
    for (const route of routes) {
      await p.goto(site.origin + route)
      const r = await p.evaluate(async () => {
        const imgs = [...document.querySelectorAll('img')]
        imgs.forEach((i) => { i.loading = 'eager' })
        const broken = (await Promise.all(imgs.map((i) => i.decode().then(() => null, () => i.src)))).filter(Boolean)
        const small = [...document.querySelectorAll('button, .button, input[type=range]')]
          .filter((e) => e.offsetParent && e.getBoundingClientRect().height < 35).map((e) => e.textContent)
        return { over: document.documentElement.scrollWidth - document.documentElement.clientWidth, broken, small, noAlt: imgs.filter((i) => !i.hasAttribute('alt')).length, h1: document.querySelectorAll('h1').length }
      })
      assert.deepEqual(r, { over: 0, broken: [], small: [], noAlt: 0, h1: 1 }, `${route} at ${width}`)
    }
    assert.deepEqual(p.problems, [])
  })
}

test('text keeps at least 4.5:1 contrast at every hour', async () => {
  const p = await site.page()
  await p.goto(`${site.origin}collection/`)
  for (const phase of ['light', 'dusk', 'blue', 'dark']) {
    const ratios = await p.evaluate((phase) => {
      document.documentElement.dataset.phase = phase
      const probe = document.createElement('i')
      document.body.append(probe)
      const lum = (name) => {
        probe.style.color = `var(${name})`
        const v = getComputedStyle(probe).color.match(/[\d.]+/g).slice(0, 3).map((n) => { const c = n / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
        return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]
      }
      const ground = lum('--ground')
      return ['--ink', '--quiet'].map((n) => { const [a, b] = [lum(n), ground].sort((x, y) => y - x); return (a + 0.05) / (b + 0.05) })
    }, phase)
    for (const r of ratios) assert.ok(r >= 4.5, `${phase}: ${r}`)
  }
})
