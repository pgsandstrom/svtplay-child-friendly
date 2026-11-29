import assert from "node:assert/strict"
import { test } from "node:test"

import { stripHighlight } from "./text.ts"

test("stripHighlight removes search match markers", () => {
  assert.equal(stripHighlight("<em>Smurf</em>arna"), "Smurfarna")
  assert.equal(stripHighlight("Bolibompa"), "Bolibompa")
})
