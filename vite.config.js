import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' makes the build work under https://<user>.github.io/Rock_Paper_Scissors/
export default defineConfig({ base: './', plugins: [react()] })
