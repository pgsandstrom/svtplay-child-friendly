import type { KnipConfig } from "knip"

// `!` suffix marks a pattern as production. Tests are entries in default mode only,
// so --production flags source files that are only reachable through tests.
const config: KnipConfig = {
  entry: ["src/**/*.test.ts"],
  project: ["src/**/*.{ts,tsx}!", "src/**/*.{scss,sass}!"],
}

export default config
