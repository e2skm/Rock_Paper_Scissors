export const MOVES = ['rock', 'paper', 'scissors']
export const NAMES = { rock: 'Rock', paper: 'Paper', scissors: 'Scissors' }
export const MATCHES = {
  endless: { label: 'Endless', target: Infinity },
  bo3: { label: 'Best of 3', target: 2 },
  bo5: { label: 'Best of 5', target: 3 },
}
const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' }

export const randomMove = () => MOVES[Math.floor(Math.random() * MOVES.length)]

export function judge(player, computer) {
  if (player === computer) return 'tie'
  return BEATS[player] === computer ? 'win' : 'loss'
}

export function newGame(match = 'endless') {
  return { match, score: { wins: 0, losses: 0, ties: 0 }, streak: 0, best: 0, history: [], rounds: 0 }
}

export function matchWinner({ match, score }) {
  const { target } = MATCHES[match]
  if (score.wins >= target) return 'you'
  if (score.losses >= target) return 'computer'
  return null
}

export const roundsPlayed = ({ score }) => score.wins + score.losses + score.ties

export function gameReducer(state, action) {
  if (action.type === 'new') return newGame(action.match ?? state.match)
  if (action.type !== 'play' || matchWinner(state)) return state

  const { player, computer } = action
  const result = judge(player, computer)
  const key = { win: 'wins', loss: 'losses', tie: 'ties' }[result]
  // A tie neither extends nor breaks a winning streak.
  const streak = result === 'win' ? state.streak + 1 : result === 'loss' ? 0 : state.streak
  const rounds = state.rounds + 1
  return {
    ...state,
    rounds,
    streak,
    best: Math.max(state.best, streak),
    score: { ...state.score, [key]: state.score[key] + 1 },
    history: [{ id: rounds, player, computer, result }, ...state.history].slice(0, 8),
  }
}

// Restores a saved game, including the score saved by the original non-React version.
export function loadGame(storage) {
  const read = (key) => {
    try {
      return JSON.parse(storage.getItem(key))
    } catch {
      return null
    }
  }
  const count = (n) => (Number.isInteger(n) && n >= 0 ? n : 0)
  const scoreFrom = (s) => ({ wins: count(s?.wins), losses: count(s?.losses), ties: count(s?.ties) })

  const saved = read('rps-game')
  if (saved?.score && MATCHES[saved.match]) {
    const game = { ...newGame(saved.match), ...saved, score: scoreFrom(saved.score) }
    return { ...game, history: Array.isArray(saved.history) ? saved.history : [] }
  }
  const old = read('score')
  if (!old) return newGame()
  const score = scoreFrom(old)
  return { ...newGame(), score, rounds: roundsPlayed({ score }) }
}
