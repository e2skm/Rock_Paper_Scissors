import { SIGNS } from '../gesture/signs.js'

export default function HoldMeter({ hold, idle }) {
  const sign = SIGNS[hold.name]
  let text = idle
  if (!hold.armed) text = 'Lower your hand to continue'
  else if (sign) text = `Hold for ${sign.label.toLowerCase()}`
  return (
    <div className="hold">
      <div className="hold-ring" style={{ '--p': hold.armed ? hold.progress : 0 }} aria-hidden="true">
        <span>{sign && hold.armed ? sign.emoji : '🖐️'}</span>
      </div>
      <p>{text}</p>
    </div>
  )
}
