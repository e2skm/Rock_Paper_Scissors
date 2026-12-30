// Keys are the category names of MediaPipe's built-in gesture recognizer.
export const SIGNS = {
  Closed_Fist: { emoji: '✊', sign: 'Fist', action: 'rock', label: 'Rock' },
  Open_Palm: { emoji: '✋', sign: 'Open palm', action: 'paper', label: 'Paper' },
  Victory: { emoji: '✌️', sign: 'Two fingers', action: 'scissors', label: 'Scissors' },
  Pointing_Up: { emoji: '☝️', sign: 'Point up', action: 'reset', label: 'Reset score' },
  ILoveYou: { emoji: '🤟', sign: 'Thumb, index and little finger', action: 'end', label: 'End game' },
  Thumb_Up: { emoji: '👍', sign: 'Thumbs up', action: 'yes', label: 'Yes' },
  Thumb_Down: { emoji: '👎', sign: 'Thumbs down', action: 'no', label: 'No' },
}

// Commands need a longer hold than moves, so they are hard to trigger by accident.
export const holdMs = (name) => (['rock', 'paper', 'scissors'].includes(SIGNS[name].action) ? 800 : 1200)
