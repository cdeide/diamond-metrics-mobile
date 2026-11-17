import assert from 'node:assert/strict'
import test from 'node:test'
import { nextTabScrollState } from '../src/navigation/tab-scroll-state.js'

const initial = { offset: 0, direction: 0, travel: 0, compact: false }

test('accumulated downward scroll compacts and upward scroll restores navigation', () => {
  let state = nextTabScrollState(initial, 10, 1000)
  assert.equal(state.compact, false)
  state = nextTabScrollState(state, 20, 1000)
  assert.equal(state.compact, true)
  state = nextTabScrollState(state, 18, 1000)
  assert.equal(state.compact, true)
  state = nextTabScrollState(state, 9, 1000)
  assert.equal(state.compact, true)
  state = nextTabScrollState(state, 4, 1000)
  assert.equal(state.compact, false)
})

test('small alternating movements do not toggle the bar', () => {
  let state = nextTabScrollState(initial, 100, 1000)
  for (const offset of [97, 101, 98, 103, 99]) state = nextTabScrollState(state, offset, 1000)
  assert.equal(state.compact, true)
  state = nextTabScrollState(state, 82, 1000)
  assert.equal(state.compact, false)
})

test('bottom overscroll and rebound do not falsely expand the bar', () => {
  let state = nextTabScrollState(initial, 1000, 1000)
  state = nextTabScrollState(state, 1050, 1000)
  state = nextTabScrollState(state, 1000, 1000)
  assert.equal(state.compact, true)
  state = nextTabScrollState(state, 980, 1000)
  assert.equal(state.compact, false)
})

test('top bounce and content shorter than the viewport stay expanded', () => {
  assert.equal(nextTabScrollState(initial, -30, 1000).compact, false)
  assert.equal(nextTabScrollState(initial, 50, -100).compact, false)
  const compact = nextTabScrollState(initial, 80, 1000)
  assert.equal(nextTabScrollState(compact, 0, 1000).compact, false)
})
