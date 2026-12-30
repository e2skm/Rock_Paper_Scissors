// Serve MediaPipe's WebAssembly from our own site, so it always matches the installed package.
import { cpSync } from 'node:fs'
cpSync('node_modules/@mediapipe/tasks-vision/wasm', 'public/mediapipe', { recursive: true })
