const MORNING = { from: 5 * 60, to: 10 * 60 }
const DINNER = { from: 18 * 60 + 30, to: 20 * 60 }

/** Shown when the episode picked as the last one has ended. */
export function endMessage(now: Date): string {
  const minutes = now.getHours() * 60 + now.getMinutes()
  if (isWithin(minutes, DINNER)) {
    return "Dags för kvällsmat!"
  }
  if (isWithin(minutes, MORNING)) {
    return "Dags att göra sig iordning!"
  }
  return "Slut på TV!"
}

function isWithin(minutes: number, range: { from: number; to: number }): boolean {
  return minutes >= range.from && minutes < range.to
}
