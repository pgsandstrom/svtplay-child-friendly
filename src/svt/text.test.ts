import assert from "node:assert/strict"
import { test } from "node:test"

import { stripHighlight, titleContains } from "./text.ts"

test("stripHighlight removes search match markers", () => {
  assert.equal(stripHighlight("<em>Smurf</em>arna"), "Smurfarna")
  assert.equal(stripHighlight("Bolibompa"), "Bolibompa")
})

test("titleContains matches anywhere in the title, ignoring case", () => {
  assert.equal(titleContains("Supertatis", "tat"), true)
  assert.equal(titleContains("Småpotatis", "SMÅ"), true)
  assert.equal(titleContains("Bolibompa", "tat"), false)
})
