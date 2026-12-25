import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { open } from './browser.mjs'

let site
before(async () => { site = await open() })
after(() => site.close())

test('filters narrow the collection and live in the URL', async () => {
  const p = await site.page()
  await p.goto(`${site.origin}collection/`)
  const cards = p.locator('.collection .card')
  for (const [name, n] of [['Outerwear', 1], ['Tailoring', 1], ['Leather goods', 1], ['Ready-to-wear', 2], ['Footwear', 1], ['Fragrance', 3], ['All', 9]]) {
    await p.locator('.filters').getByRole('button', { name }).click()
    assert.equal(await cards.count(), n, name)
  }
  await p.goto(`${site.origin}collection/?category=Ready-to-wear`)
  assert.equal(await cards.count(), 2)
})

test('every internal link leads to a real page', async () => {
  const p = await site.page()
  const seen = new Set()
  const queue = [site.origin]
  while (queue.length) {
    const url = queue.pop()
    if (seen.has(url)) continue
    seen.add(url)
    const res = await p.goto(url)
    assert.equal(res.status(), 200, url)
    assert.notEqual(await p.locator('main h1').innerText(), 'This room is empty', url)
    queue.push(...(await p.locator('a[href]').evaluateAll((as) => as.map((a) => a.href.split('#')[0]))))
  }
  assert.equal([...seen].filter((u) => !u.includes('?')).length, 14)
  assert.deepEqual(p.problems, [])
})

test('mobile menu opens, navigates, and hands over to the bag', async () => {
  const p = await site.page({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  await p.goto(site.origin)
  await p.getByRole('button', { name: 'Menu' }).tap()
  const menu = p.getByRole('dialog', { name: 'Menu' })
  await menu.getByRole('link', { name: 'Maison' }).tap()
  await p.waitForURL('**/maison/')
  assert.equal(await menu.isVisible(), false)
  await p.getByRole('button', { name: 'Menu' }).tap()
  await menu.getByRole('button', { name: 'Bag' }).tap()
  await p.getByRole('dialog', { name: 'Your bag' }).waitFor()
  assert.equal(await menu.isVisible(), false)
})

test('back and forward work, and focus follows the page', async () => {
  const p = await site.page()
  await p.goto(site.origin)
  await p.getByRole('link', { name: 'Explore the collection' }).click()
  assert.equal(await p.evaluate(() => document.activeElement.tagName), 'H1')
  assert.equal(await p.title(), 'Blue Hour collection | OREVANE')
  await p.goBack()
  await p.locator('#hero-title').waitFor()
  await p.goForward()
  await p.locator('.collection').waitFor()
})

test('lookbook answers to keys, buttons and swipes', async () => {
  const p = await site.page()
  await p.goto(`${site.origin}lookbook/`, { waitUntil: 'networkidle' })
  const time = () => p.locator('.look-time').innerText()
  await p.keyboard.press('ArrowRight')
  assert.equal(await time(), '17:08')
  await p.getByRole('slider', { name: 'Frame' }).fill('8')
  assert.equal(await time(), '18:00')
  assert.ok(await p.getByRole('button', { name: 'Later' }).isDisabled())
  await p.getByRole('slider', { name: 'Frame' }).focus()
  await p.keyboard.press('Home')
  await p.keyboard.press('ArrowRight')
  assert.equal(await time(), '17:08')
  await p.getByRole('slider', { name: 'Frame' }).fill('3')
  assert.equal(await time(), '17:23')
  await p.mouse.move(1100, 400)
  await p.mouse.down()
  await p.mouse.move(900, 400, { steps: 4 })
  await p.mouse.up()
  assert.equal(await time(), '17:30')
})

test('the hour relights the site and is remembered', async () => {
  const p = await site.page()
  await p.goto(`${site.origin}collection/`)
  const phase = () => p.evaluate(() => document.documentElement.dataset.phase)
  assert.equal(await phase(), 'light')
  await p.getByRole('slider').focus()
  await p.keyboard.press('End')
  assert.equal(await phase(), 'dark')
  assert.equal(await p.getByRole('slider').getAttribute('aria-valuetext'), '18:00, After dark')
  assert.equal(await p.locator('.card-late').first().evaluate(async (e) => { await new Promise((r) => setTimeout(r, 100)); return getComputedStyle(e).opacity }), '1')
  await p.reload()
  assert.equal(await phase(), 'dark')
  await p.getByRole('button', { name: 'Blue hour', exact: true }).click()
  assert.equal(await phase(), 'blue')
  await p.goto(site.origin)
  assert.equal(await p.locator('.hour-clock').innerText(), '17:40')
})

test('the opening light plays once with motion allowed and yields to the visitor', async () => {
  const p = await site.page({ reducedMotion: 'no-preference' })
  await p.goto(site.origin)
  await p.waitForFunction(() => document.querySelector('.hour-clock')?.textContent === '17:18', null, { timeout: 8000 })
  await p.getByRole('slider').focus()
  await p.keyboard.press('End')
  assert.equal(await p.locator('.hour-clock').innerText(), '18:00')
  assert.deepEqual(p.problems, [])
})
