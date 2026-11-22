import assert from 'node:assert/strict'
import test from 'node:test'
import { getTabBarBottom } from '../src/navigation/tab-bar-layout.js'

test('floating tab bar keeps its minimum margin when the bottom safe area is small', () => {
  assert.equal(getTabBarBottom(0), 12)
  assert.equal(getTabBarBottom(8), 12)
})

test('floating tab bar stays entirely above the system navigation area', () => {
  assert.equal(getTabBarBottom(34), 34)
  assert.equal(getTabBarBottom(48), 48)
})
