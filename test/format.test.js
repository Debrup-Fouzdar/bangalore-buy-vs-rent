import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inr, inrShort, years, halfYears, aboutYears } from '../src/lib/format.js'

test('money reads in lakhs and crores, never as 100k', () => {
  assert.equal(inr(99600), '₹1.0 L')
  assert.equal(inr(48000), '₹48,000')
  assert.equal(inr(14375000), '₹1.44 Cr')
  assert.equal(inr(-250000), '-₹2.5 L')
})

test('headline years round to the nearest half', () => {
  assert.equal(halfYears(6.42), '6½')
  assert.equal(halfYears(2.83), '3')
  assert.equal(halfYears(0.6), '½')
  assert.equal(aboutYears(1.1), '1 year')
  assert.equal(aboutYears(11.08), '11 years')
  assert.equal(aboutYears(0.1), 'under half a year')
})

test('exact years never show 12 months', () => {
  assert.equal(years(5.99), '6 yr')
  assert.equal(years(6.42), '6 yr 5 mo')
})

test('short money keeps full rupees under a lakh', () => {
  assert.equal(inrShort(99800), '₹99,800')
  assert.equal(inrShort(101796), '₹1.02 L')
})
