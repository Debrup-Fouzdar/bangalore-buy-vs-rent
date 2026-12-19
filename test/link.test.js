// Tests for which page state a link opens.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readLink, writeLink, coldScenario, investKind } from '../src/lib/link.js'
import { defaultsFor, investOption } from '../src/lib/scenario.js'

test('an empty link is the city view, with the spare money not saved', () => {
  const { scenario, open } = readLink('')
  assert.equal(open, false)
  assert.equal(investKind(scenario), 'spend')
  assert.equal(writeLink(scenario, false), '')
})

test('links shared before the default changed keep meaning a fixed deposit', () => {
  const old = readLink('#a=HSR+Layout&r=52000')
  assert.equal(old.open, true)
  assert.equal(old.scenario.area, 'HSR Layout')
  assert.equal(investKind(old.scenario), 'fd')
  assert.equal(old.scenario.investFraction, 100)
})

test('an old link with no area opens Whitefield', () => {
  const { scenario, open } = readLink('#r=40000')
  assert.equal(open, true)
  assert.equal(scenario.area, 'Whitefield')
  assert.equal(investKind(scenario), 'fd')
})

test('an open area always names itself in the link, Whitefield included', () => {
  const s = coldScenario()
  const link = writeLink(s, true)
  assert.match(link, /^a=Whitefield/)
  const back = readLink('#' + link)
  assert.equal(back.open, true)
  assert.deepEqual(back.scenario, s)
})

test('every money choice survives a round trip with an area open', () => {
  for (const kind of ['fd', 'equity', 'spend']) {
    const d = defaultsFor('Koramangala', '3 BHK')
    const s = { ...d, ...investOption(kind, d) }
    const back = readLink('#' + writeLink(s, true))
    assert.equal(investKind(back.scenario), kind)
    assert.deepEqual(back.scenario, s)
  }
})
