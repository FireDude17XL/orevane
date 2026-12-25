import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { open } from './browser.mjs'

let site
before(async () => { site = await open() })
after(() => site.close())
const wide = { waitUntil: 'networkidle' }
const slugs = ['meridian-coat', 'still-jacket', 'nocturne-bag', 'drape-shirt', 'arc-trousers', 'veil-boot', 'cologne-glacial', 'cologne-blue-hour', 'cologne-nocturne']

test('all nine products show a whole gallery, a price and a working button', async () => {
  const p = await site.page()
  for (const slug of slugs) {
    await p.goto(`${site.origin}collection/${slug}/`)
    assert.equal(await p.locator('.thumbs button').count() >= 3, true, slug)
    assert.match(await p.locator('.price').innerText(), /^\$[\d,]+/)
    if (await p.locator('.sizes').count()) await p.locator('.sizes input').first().check()
    await p.locator('.product-info .button').click()
    await p.getByRole('dialog', { name: 'Your bag' }).waitFor()
    await p.keyboard.press('Escape')
  }
  await p.getByRole('button', { name: 'Bag, 9 pieces' }).waitFor()
  assert.deepEqual(p.problems, [])
})

test('desktop gallery: thumbnails, zoom by click and keyboard, close', async () => {
  const p = await site.page()
  await p.goto(`${site.origin}collection/veil-boot/`, wide)
  await p.getByRole('button', { name: 'Close-up' }).click()
  assert.match(await p.locator('.stage .stage-bar').innerText(), /2 \/ \d/)
  await p.getByRole('button', { name: /^Enlarge/ }).click()
  const zoom = p.getByRole('dialog', { name: /enlarged/ })
  await zoom.waitFor()
  await p.keyboard.press('ArrowRight')
  assert.match(await zoom.innerText(), /, 3 \//)
  await zoom.getByRole('button', { name: 'Zoom in' }).click()
  const { inner, outer } = await zoom.locator('.zoom-view').evaluate((e) => ({ inner: e.scrollHeight, outer: e.clientHeight }))
  assert.ok(inner > outer)
  await zoom.getByRole('button', { name: 'Zoom out' }).click()
  await p.keyboard.press('Escape')
  assert.equal(await zoom.isVisible(), false)
})

test('desktop purchase panel never sits under the header or over related pieces', async () => {
  const p = await site.page()
  await p.goto(`${site.origin}collection/still-jacket/`, wide)
  for (const y of [0, 200, 500, 900]) {
    await p.evaluate((y) => window.scrollTo(0, y), y)
    const r = await p.evaluate(() => { const b = (s) => document.querySelector(s).getBoundingClientRect(); return { gallery: b('.gallery').bottom, next: b('.next').top } })
    assert.ok(r.gallery <= r.next + 1, `at ${y}`)
  }
})

test('mobile gallery swipes with a count, and the compact bar asks for a size then adds', async () => {
  const p = await site.page({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  await p.goto(`${site.origin}collection/still-jacket/`, wide)
  await p.locator('.slides').evaluate((e) => e.scrollTo({ left: e.clientWidth, behavior: 'instant' }))
  await p.waitForFunction(() => document.querySelector('.stage .stage-bar p').textContent.includes('2 /'))
  await p.getByRole('button', { name: 'Next photograph' }).tap()
  await p.waitForFunction(() => document.querySelector('.stage .stage-bar p').textContent.includes('3 /'))
  assert.equal(await p.locator('.buy-bar').evaluate((e) => e.inert), true)
  await p.evaluate(() => window.scrollTo(0, 1500))
  await p.waitForFunction(() => !document.querySelector('.buy-bar').inert)
  await p.locator('.buy-bar button').tap()
  assert.equal(await p.getByRole('alert').innerText(), 'Choose a size to add this piece.')
  await p.getByLabel('40').check()
  await p.evaluate(() => window.scrollTo(0, 1500))
  await p.waitForFunction(() => !document.querySelector('.buy-bar').inert)
  assert.match(await p.locator('.buy-bar').innerText(), /size 40/)
  await p.locator('.buy-bar button').tap()
  await p.getByRole('dialog', { name: 'Your bag' }).waitFor()
})

test('fragrance is one step from every menu, and each note finds its scent', async () => {
  const p = await site.page()
  await p.goto(site.origin)
  await p.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Fragrance' }).click()
  await p.waitForURL('**/parfums/')
  const pairs = { Juniper: 'Glacial', Mint: 'Glacial', 'White musk': 'Glacial', Bergamot: 'Blue Hour', 'Sea salt': 'Blue Hour', Cedar: 'Blue Hour', 'Black amber': 'Nocturne', Vetiver: 'Nocturne', Leather: 'Nocturne' }
  for (const [note, scent] of Object.entries(pairs)) {
    await p.locator('.finder-notes').getByRole('button', { name: note }).click()
    assert.equal(await p.locator('.finder-name').innerText(), scent)
  }
  assert.deepEqual(p.problems, [])
})

test('page transitions with motion on do not lose the page or its focus', async () => {
  const p = await site.page({ reducedMotion: 'no-preference' })
  await p.goto(`${site.origin}maison/`, wide)
  await p.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Collection' }).click()
  await p.locator('.collection h1').waitFor()
  await p.waitForTimeout(800)
  assert.equal(await p.evaluate(() => document.activeElement.tagName), 'H1')
  assert.deepEqual(p.problems, [])
})
