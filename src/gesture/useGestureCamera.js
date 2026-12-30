import { useEffect, useRef, useState } from 'react'
import { initialHold, stepHold } from './hold.js'
import { SIGNS, holdMs } from './signs.js'

const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task'
const MIN_CONFIDENCE = 0.55

function explain(error) {
  if (error.name === 'NotAllowedError')
    return "Camera access is blocked. Allow the camera in your browser's site settings, then try again."
  if (error.name === 'NotFoundError') return 'No camera found. Connect one, then try again.'
  if (error.name === 'NotReadableError') return 'The camera is in use by another app. Close it, then try again.'
  return 'Hand tracking could not load. Check your connection, then try again.'
}

async function createRecognizer() {
  // Loaded on demand so players who only click never download it.
  const { FilesetResolver, GestureRecognizer } = await import('@mediapipe/tasks-vision')
  const base = new URL(`${import.meta.env.BASE_URL}mediapipe`, document.baseURI).href
  const files = await FilesetResolver.forVisionTasks(base)
  const create = (delegate) =>
    GestureRecognizer.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate },
      runningMode: 'VIDEO',
      numHands: 1,
    })
  const recognizer = await create('GPU').catch(() => create('CPU'))
  return { recognizer, connections: GestureRecognizer.HAND_CONNECTIONS }
}

function drawHand(canvas, video, points, connections) {
  if (canvas.width !== video.videoWidth) {
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
  }
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  if (!points) return
  const x = (p) => p.x * canvas.width
  const y = (p) => p.y * canvas.height
  ctx.strokeStyle = '#ffc93c'
  ctx.lineWidth = canvas.width / 160
  ctx.beginPath()
  for (const { start, end } of connections) {
    ctx.moveTo(x(points[start]), y(points[start]))
    ctx.lineTo(x(points[end]), y(points[end]))
  }
  ctx.stroke()
  ctx.fillStyle = '#fff'
  for (const p of points) {
    ctx.beginPath()
    ctx.arc(x(p), y(p), canvas.width / 130, 0, Math.PI * 2)
    ctx.fill()
  }
}

/**
 * Runs the webcam and recognizer while `enabled`.
 * `allowed` lists the signs that do something right now; `onSign` fires once per held sign.
 */
export function useGestureCamera({ enabled, allowed, onSign }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const latest = useRef({ allowed, onSign })
  const [status, setStatus] = useState('off')
  const [error, setError] = useState('')
  const [hold, setHold] = useState({ name: null, progress: 0, armed: true })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    latest.current = { allowed, onSign }
  })

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    let frame = 0
    let stream = null
    let recognizer = null
    let state = initialHold
    let videoTime = -1

    const stop = () => {
      cancelled = true
      cancelAnimationFrame(frame)
      stream?.getTracks().forEach((track) => track.stop())
      recognizer?.close()
      recognizer = null
    }

    async function start() {
      setStatus('loading')
      setError('')
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw Object.assign(new Error('insecure'), { name: 'NotFoundError' })
        }
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        })
        if (cancelled) return stop()
        const video = videoRef.current
        video.srcObject = stream
        await video.play()
        const loaded = await createRecognizer()
        recognizer = loaded.recognizer
        if (cancelled) return stop()
        setStatus('ready')

        const tick = () => {
          if (cancelled) return
          if (video.currentTime !== videoTime && video.videoWidth) {
            videoTime = video.currentTime
            const now = performance.now()
            const found = recognizer.recognizeForVideo(video, now)
            drawHand(canvasRef.current, video, found.landmarks[0], loaded.connections)
            const top = found.gestures[0]?.[0]
            const name =
              top && top.score >= MIN_CONFIDENCE && latest.current.allowed.includes(top.categoryName)
                ? top.categoryName
                : null
            const step = stepHold(state, name, now, holdMs)
            state = step.state
            setHold({
              name: step.fired ?? (SIGNS[state.name] ? state.name : null),
              progress: step.progress,
              armed: state.armed,
            })
            if (step.fired) latest.current.onSign(step.fired)
          }
          frame = requestAnimationFrame(tick)
        }
        tick()
      } catch (e) {
        if (cancelled) return
        stop()
        console.error(e)
        setError(explain(e))
        setStatus('error')
      }
    }

    start()
    return () => {
      stop()
      setStatus('off')
      setHold({ name: null, progress: 0, armed: true })
    }
  }, [enabled, attempt])

  return { videoRef, canvasRef, status, error, hold, retry: () => setAttempt((n) => n + 1) }
}
