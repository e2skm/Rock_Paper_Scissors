import test from 'node:test'
import assert from 'node:assert/strict'
import { MOVES, gameReducer, judge, loadGame, matchWinner, newGame } from '../src/game/logic.js'
import { initialHold, stepHold } from '../src/gesture/hold.js'

test('every pairing is judged correctly', () => {
  const table = MOVES.map((p) => MOVES.map((c) => judge(p, c)))
  assert.deepEqual(table, [
    ['tie', 'loss', 'win'],
    ['win', 'tie', 'loss'],
    ['loss', 'win', 'tie'],
  ])
})

test('best of 3 ends at two wins and ignores further rounds', () => {
  const round = { type: 'play', player: 'rock', computer: 'scissors' }
  let g = newGame('bo3')
  g = gameReducer(gameReducer(g, round), round)
  assert.equal(matchWinner(g), 'you')
  assert.equal(gameReducer(g, round), g)
  assert.equal(g.best, 2)
})

test('keeps the score saved by the old version, and survives bad data', () => {
  const storage = (data) => ({ getItem: (k) => data[k] ?? null })
  assert.deepEqual(loadGame(storage({ score: '{"wins":4,"losses":2,"ties":1}' })).score, { wins: 4, losses: 2, ties: 1 })
  assert.deepEqual(loadGame(storage({ 'rps-game': 'oops' })), newGame())
})

// Feeds [label, durationMs] segments at 20 frames per second.
function run(segments) {
  let state = initialHold
  let now = 1000
  const fired = []
  for (const [name, ms] of segments) {
    for (const end = now + ms; now < end; now += 50) {
      const step = stepHold(state, name, now, () => 800)
      state = step.state
      if (step.fired) fired.push(step.fired)
    }
  }
  return fired
}

test('a held sign fires once, however long it is held', () => {
  assert.deepEqual(run([['A', 5000]]), ['A'])
})
test('a brief sign does not fire', () => {
  assert.deepEqual(run([['A', 500], [null, 400], ['A', 500]]), [])
})
test('the hand must be lowered between triggers', () => {
  assert.deepEqual(run([['A', 1000], ['B', 2000]]), ['A'])
  assert.deepEqual(run([['A', 1000], [null, 400], ['B', 1000]]), ['A', 'B'])
})
test('one dropped frame does not restart the hold', () => {
  assert.deepEqual(run([['A', 500], [null, 50], ['A', 400]]), ['A'])
})
