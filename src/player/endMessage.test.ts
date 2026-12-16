import assert from "node:assert/strict"
import { test } from "node:test"

import { endMessage } from "./endMessage.ts"

test("dinner between 18:30 and 20:00", () => {
  assert.equal(endMessage(at(18, 30)), "Dags för kvällsmat!")
  assert.equal(endMessage(at(19, 59)), "Dags för kvällsmat!")
  assert.equal(endMessage(at(18, 29)), "Slut på TV!")
  assert.equal(endMessage(at(20, 0)), "Slut på TV!")
})

test("getting ready in the morning, 05:00 to 10:00", () => {
  assert.equal(endMessage(at(5, 0)), "Dags att göra sig iordning!")
  assert.equal(endMessage(at(9, 59)), "Dags att göra sig iordning!")
  assert.equal(endMessage(at(4, 59)), "Slut på TV!")
  assert.equal(endMessage(at(10, 0)), "Slut på TV!")
})

function at(hours: number, minutes: number): Date {
  return new Date(2026, 11, 16, hours, minutes)
}
