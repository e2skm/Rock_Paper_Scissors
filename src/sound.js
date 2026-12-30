let audio
const TUNES = { win: [523, 659, 784], loss: [330, 247], tie: [440, 440] }

export function playSound(result) {
  try {
    audio ??= new AudioContext()
    audio.resume()
    TUNES[result].forEach((freq, i) => {
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      const at = audio.currentTime + i * 0.09
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.08, at)
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.15)
      osc.connect(gain).connect(audio.destination)
      osc.start(at)
      osc.stop(at + 0.15)
    })
  } catch {
    // Sound is optional.
  }
}
