import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  server: {
    port: 3000,
  },
  preview: {
    port: 3333,
    strictPort: true,
  },
  plugins: [react({ compiler: true })],
})
