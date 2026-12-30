import { useCallback, useEffect, useReducer, useState } from 'react'
import CameraPanel from './components/CameraPanel.jsx'
import HoldMeter from './components/HoldMeter.jsx'
import Modal from './components/Modal.jsx'
import { MATCHES, MOVES, NAMES, gameReducer, loadGame, matchWinner, randomMove, roundsPlayed } from './game/logic.js'
import { SIGNS } from './gesture/signs.js'
import { useGestureCamera } from './gesture/useGestureCamera.js'
import { playSound } from './sound.js'

const RESULT_TEXT = { win: 'You win', loss: 'You lose', tie: 'Tie' }
const image = (move) => `${import.meta.env.BASE_URL}images/${NAMES[move]}-emoji.png`

function store(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Private browsing can refuse storage; the game still works.
  }
}

function Hand({ who, move, roundId }) {
  return (
    <figure className={`hand hand-${who === 'You' ? 'you' : 'cpu'}`}>
      <div className="disc">
        <img key={roundId} className={roundId ? 'thrown' : ''} src={image(move ?? 'rock')} alt={move ? NAMES[move] : ''} />
      </div>
      <figcaption>{who}</figcaption>
    </figure>
  )
}

export default function App() {
  const [game, dispatch] = useReducer(gameReducer, undefined, () => {
    try {
      return loadGame(localStorage)
    } catch {
      return loadGame({ getItem: () => null })
    }
  })
  const [useCamera, setUseCamera] = useState(false)
  const [sound, setSound] = useState(() => {
    try {
      return localStorage.getItem('rps-sound') !== 'off'
    } catch {
      return true
    }
  })
  const [auto, setAuto] = useState(false)
  // null, { type: 'reset' }, { type: 'mode', match } or { type: 'summary' }
  const [dialog, setDialog] = useState(null)
  // The saved game may already be finished, so only rounds from this visit animate or make noise.
  const [startRounds] = useState(game.rounds)

  const winner = matchWinner(game)
  const played = roundsPlayed(game)
  const open = dialog ?? (winner ? { type: 'summary' } : null)
  const last = game.history[0]
  const fresh = game.rounds > startRounds

  const play = useCallback((player) => {
    dispatch({ type: 'play', player, computer: randomMove() })
  }, [])

  const startNewGame = useCallback((match) => {
    dispatch({ type: 'new', match })
    setDialog(null)
  }, [])

  const askReset = () => {
    if (!played) return
    setAuto(false)
    setDialog({ type: 'reset' })
  }
  const endGame = () => {
    if (!played) return
    setAuto(false)
    setDialog({ type: 'summary' })
  }
  const chooseMatch = (match) => {
    if (match === game.match) return
    setAuto(false)
    if (played) setDialog({ type: 'mode', match })
    else startNewGame(match)
  }
  const confirm = () => startNewGame(open.type === 'mode' ? open.match : game.match)
  const dismiss = winner && open?.type === 'summary' ? null : () => setDialog(null)

  useEffect(() => store('rps-game', JSON.stringify(game)), [game])
  useEffect(() => store('rps-sound', sound ? 'on' : 'off'), [sound])

  useEffect(() => {
    if (sound && fresh && last) playSound(last.result)
    // Only a new round should make a noise, not toggling sound.
  }, [game.rounds]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!auto || open) return
    const id = setInterval(() => play(randomMove()), 1000)
    return () => clearInterval(id)
  }, [auto, open, play])

  useEffect(() => {
    if (winner) setAuto(false)
  }, [winner])

  useEffect(() => {
    const onKey = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return
      if (['SELECT', 'INPUT', 'TEXTAREA'].includes(event.target.tagName)) return
      const key = event.key.toLowerCase()
      if (open) {
        if (key === 'y') confirm()
        else if (key === 'n') dismiss?.()
        return
      }
      if (key === 'r') play('rock')
      else if (key === 'p') play('paper')
      else if (key === 's') play('scissors')
      else if (key === 'a') setAuto((on) => !on)
      else if (key === 'e') endGame()
      else if (key === 'backspace') {
        event.preventDefault()
        askReset()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  let allowed
  if (open) allowed = dismiss ? ['Thumb_Up', 'Thumb_Down'] : ['Thumb_Up']
  else {
    allowed = auto ? [] : ['Closed_Fist', 'Open_Palm', 'Victory']
    if (played) allowed.push('Pointing_Up', 'ILoveYou')
  }

  const onSign = (name) => {
    const { action } = SIGNS[name]
    if (MOVES.includes(action)) play(action)
    else if (action === 'reset') askReset()
    else if (action === 'end') endGame()
    else if (action === 'yes') confirm()
    else dismiss?.()
  }

  const camera = useGestureCamera({ enabled: useCamera, allowed, onSign })
  const { wins, losses, ties } = game.score
  const rate = played ? Math.round((wins / played) * 100) : 0
  const { target, label } = MATCHES[game.match]
  const gestureHelp = useCamera && camera.status === 'ready'

  return (
    <main>
      <header>
        <h1>Rock, paper, scissors</h1>
        <div className="settings">
          <div className="segmented" role="group" aria-label="How to play">
            <button aria-pressed={!useCamera} onClick={() => setUseCamera(false)}>Buttons</button>
            <button aria-pressed={useCamera} onClick={() => setUseCamera(true)}>Hand gestures</button>
          </div>
          <label>
            Game length{' '}
            <select
              value={game.match}
              onChange={(e) => {
                chooseMatch(e.target.value)
                e.target.blur()
              }}
            >
              {Object.entries(MATCHES).map(([id, m]) => (
                <option key={id} value={id}>{m.label}</option>
              ))}
            </select>
          </label>
          <button className="btn ghost" aria-pressed={sound} onClick={() => setSound(!sound)}>
            Sound {sound ? 'on' : 'off'}
          </button>
        </div>
      </header>

      <section className="arena" aria-label="Current round">
        <Hand who="You" move={last?.player} roundId={fresh ? game.rounds : 0} />
        <div className="tally">
          <p className="numbers" aria-label={`You ${wins}, computer ${losses}`}>
            <span>{wins}</span>
            <i aria-hidden="true">:</i>
            <span>{losses}</span>
          </p>
          <p>{ties} {ties === 1 ? 'tie' : 'ties'}</p>
          <p className="muted">{target === Infinity ? label : `${label}: first to ${target}`}</p>
        </div>
        <Hand who="Computer" move={last?.computer} roundId={fresh ? game.rounds : 0} />
      </section>

      <p className={`result ${last?.result ?? ''}`} role="status">
        {last ? RESULT_TEXT[last.result] : 'Pick your move'}
        {game.streak > 1 && <small>{game.streak} wins in a row</small>}
      </p>

      {useCamera && <CameraPanel camera={camera} allowed={allowed} />}

      <div className="moves">
        {MOVES.map((move) => (
          <button key={move} className="move" onClick={() => play(move)} disabled={auto}>
            <img src={image(move)} alt="" />
            <span>{NAMES[move]}</span>
            <kbd>{move[0].toUpperCase()}</kbd>
          </button>
        ))}
      </div>

      <div className="actions">
        <button className="btn" aria-pressed={auto} onClick={() => setAuto(!auto)}>
          {auto ? 'Stop auto play' : 'Auto play'}
        </button>
        <button className="btn" onClick={askReset} disabled={!played}>Reset score</button>
        <button className="btn danger" onClick={endGame} disabled={!played}>End game</button>
      </div>

      {game.history.length > 0 && (
        <section className="history">
          <h2>Recent rounds</h2>
          <ol>
            {game.history.map((r) => (
              <li key={r.id} className={r.result}>
                <span>
                  <img src={image(r.player)} alt={NAMES[r.player]} />
                  <img src={image(r.computer)} alt={`against ${NAMES[r.computer]}`} />
                </span>
                {RESULT_TEXT[r.result]}
              </li>
            ))}
          </ol>
        </section>
      )}

      {open && (
        <Modal
          key={open.type}
          onCancel={dismiss}
          title={
            open.type === 'reset'
              ? 'Reset the score?'
              : open.type === 'mode'
                ? `Start a new ${MATCHES[open.match].label.toLowerCase()} game?`
                : winner
                  ? winner === 'you' ? 'You won the match' : 'The computer won the match'
                  : 'Game summary'
          }
        >
          {open.type === 'summary' ? (
            <dl>
              <div><dt>Wins</dt><dd>{wins}</dd></div>
              <div><dt>Losses</dt><dd>{losses}</dd></div>
              <div><dt>Ties</dt><dd>{ties}</dd></div>
              <div><dt>Win rate</dt><dd>{rate}%</dd></div>
              <div><dt>Best streak</dt><dd>{game.best}</dd></div>
            </dl>
          ) : (
            <p>Your current score of {wins} wins, {losses} losses and {ties} ties will be cleared.</p>
          )}
          <div className="actions">
            <button className="btn primary" onClick={confirm} autoFocus>
              {open.type === 'summary' ? 'New game' : open.type === 'reset' ? 'Reset score' : 'Start new game'}
            </button>
            {dismiss && (
              <button className="btn" onClick={dismiss}>
                {open.type === 'summary' ? 'Keep playing' : 'Cancel'}
              </button>
            )}
          </div>
          {gestureHelp && (
            <HoldMeter hold={camera.hold} idle={dismiss ? '👍 yes, 👎 no' : '👍 for a new game'} />
          )}
        </Modal>
      )}
    </main>
  )
}
