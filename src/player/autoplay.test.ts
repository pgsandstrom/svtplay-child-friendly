import assert from "node:assert/strict"
import { describe, test } from "node:test"

import { upNextCountdown } from "./autoplay.ts"

describe("upNextCountdown", () => {
  test("hidden before the credits", () => {
    assert.equal(upNextCountdown(400, 419, 406), null)
  })

  test("counts down from the credits, capped by the end of the video", () => {
    assert.equal(upNextCountdown(406, 419, 406), 10)
    assert.equal(upNextCountdown(410.2, 419, 406), 6)
    assert.equal(upNextCountdown(416, 419, 406), 0)
  })

  test("shows at least 10 s before the end when the credits marker is later", () => {
    assert.equal(upNextCountdown(679, 690, 685), null)
    assert.equal(upNextCountdown(680, 690, 685), 10)
    assert.equal(upNextCountdown(690, 690, 685), 0)
  })

  test("short videos show the panel from the start", () => {
    assert.equal(upNextCountdown(0, 8, null), 8)
  })

  test("falls back to the last 10 seconds without credits info", () => {
    assert.equal(upNextCountdown(679, 690, null), null)
    assert.equal(upNextCountdown(680, 690, null), 10)
  })

  test("hidden until the duration is known", () => {
    assert.equal(upNextCountdown(0, Number.NaN, 406), null)
  })
})
