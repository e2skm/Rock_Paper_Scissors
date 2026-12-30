import HoldMeter from './HoldMeter.jsx'
import { SIGNS } from '../gesture/signs.js'

export default function CameraPanel({ camera, allowed }) {
  const { videoRef, canvasRef, status, error, hold, retry } = camera
  return (
    <section className="camera" aria-label="Hand gesture camera">
      <div className="viewfinder">
        <video ref={videoRef} playsInline muted />
        <canvas ref={canvasRef} />
        {status === 'loading' && <p className="overlay">Starting camera and hand tracking…</p>}
        {status === 'error' && (
          <div className="overlay" role="alert">
            <p>{error}</p>
            <button className="btn" onClick={retry}>Try again</button>
          </div>
        )}
      </div>
      <div className="camera-side">
        {status === 'ready' && <HoldMeter hold={hold} idle="Show a sign to the camera" />}
        <ul className="legend">
          {Object.entries(SIGNS).map(([name, s]) => (
            <li key={name} className={allowed.includes(name) ? '' : 'dim'}>
              <span aria-hidden="true">{s.emoji}</span>
              <span>
                <b>{s.label}</b>
                <small>{s.sign}</small>
              </span>
            </li>
          ))}
        </ul>
        <p className="privacy">Video is processed in your browser and is never uploaded.</p>
      </div>
    </section>
  )
}
