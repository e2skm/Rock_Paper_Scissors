# Rock Paper Scissors

Play against the computer with buttons, the keyboard, or **hand signs in front of your webcam**.
Built with React, Vite and MediaPipe. [Live demo](https://e2skm.github.io/Rock_Paper_Scissors/)

## Features
- Hand gesture mode (runs in the browser; video is never uploaded)
- Endless, best of 3 and best of 5 games, with an end-of-game summary
- Saved score (carries over from the earlier version), streaks and recent rounds
- Auto play, sound toggle, keyboard shortcuts, mobile layout

## Controls
| Action | Key | Hand sign (hold it) |
| --- | --- | --- |
| Rock / Paper / Scissors | R / P / S | Fist / Open palm / Two fingers |
| Reset score | Backspace | Point up |
| End game | E | Thumb, index and little finger |
| Yes / No in a prompt | Y / N | Thumbs up / Thumbs down |
| Auto play | A | |

Lower your hand between signs.

## Run it
```bash
npm install
npm run dev     # http://localhost:5173
npm test
npm run build   # output in dist/
```
The camera only works on `https://` or `localhost`. The gesture model is downloaded from Google
the first time gesture mode is turned on.

## Deploy to GitHub Pages
1. Replace the old files in the repository with these, including `.github/`.
2. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main`.
