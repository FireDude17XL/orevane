import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { open } from './browser.mjs'

let site
before(async () => { site = await open() })
after(() => site.close())
const bag = (p) => p.getByRole('dialog', { name: 'Your bag' })

test('size is required, then the piece is added, changed, kept and removed', async () => {
  const p = await site.page()
  await p.goto(`${site.origin}collection/meridian-coat/`)
  await p.getByRole('button', { name: 'Add to bag' }).click()
  assert.equal(await p.getByRole('alert').innerText(), 'Choose a size to add this piece.')
  assert.equal(await bag(p).isVisible(), false)

  await p.getByLabel('38').check()
  await p.getByRole('button', { name: 'Add to bag' }).click()
  await bag(p).waitFor()
  assert.match(await bag(p).innerText(), /Midnight, size 38/)
  const total = () => p.locator('.bag-total span').last().innerText()
  assert.equal(await total(), '$2,890')
  await p.getByRole('button', { name: 'One more' }).click()
  assert.equal(await total(), '$5,780')

  await p.reload()
  await p.getByRole('button', { name: 'Bag, 2 pieces' }).click()
  assert.equal(await total(), '$5,780')
  await p.getByRole('button', { name: 'One fewer' }).click()
  assert.equal(await total(), '$2,890')
  assert.ok(await p.getByRole('button', { name: 'One fewer' }).isDisabled())
  await p.getByRole('button', { name: 'Demo checkout' }).click()
  assert.match(await bag(p).innerText(), /no checkout, no charge and no order/)

  await p.getByRole('button', { name: /^Remove/ }).click()
  assert.match(await bag(p).innerText(), /Nothing here yet/)
  await p.reload()
  await p.getByRole('button', { name: 'Bag, 0 pieces' }).waitFor()
  assert.deepEqual(p.problems, [])
})

test('subtotal spans several pieces, options stay separate, quantity stops at nine', async () => {
  const p = await site.page()
  await p.goto(`${site.origin}collection/nocturne-bag/`)
  await p.getByRole('button', { name: 'Add to bag' }).click()
  for (let i = 0; i < 8; i++) await p.getByRole('button', { name: 'One more' }).click()
  assert.ok(await p.getByRole('button', { name: 'One more' }).isDisabled())
  await p.keyboard.press('Escape')
  await p.goto(`${site.origin}parfums/`)
  await p.getByRole('button', { name: 'Add Glacial to bag' }).click()
  assert.match(await bag(p).innerText(), /Glacial is in your bag/)
  assert.equal(await p.locator('.bag-line').count(), 2)
  assert.equal(await p.locator('.bag-total span').last().innerText(), '$13,505')
})

test('bags saved with a retired color keep their pieces', async () => {
  const p = await site.page()
  await p.goto(site.origin)
  await p.evaluate(() => localStorage.setItem('orevane:bag', JSON.stringify([{ slug: 'meridian-coat', colour: 'Slate', size: '38', qty: 1 }, { slug: 'meridian-coat', colour: 'Midnight', size: '38', qty: 2 }])))
  await p.reload()
  await p.getByRole('button', { name: 'Bag, 3 pieces' }).click()
  assert.equal(await p.locator('.bag-line').count(), 1)
})

test('damaged saved data does not break the site', async () => {
  const p = await site.page()
  await p.addInitScript(() => { localStorage.setItem('orevane:bag', '[{"slug":"nope","qty":-4},null]'); localStorage.setItem('orevane:hour', '{bad') })
  await p.goto(site.origin)
  await p.getByRole('button', { name: 'Bag, 0 pieces' }).waitFor()
  assert.deepEqual(p.problems, [])
})
