const COUNTDOWN_SECONDS = 10

/**
 * Seconds until the next episode starts, or null while the "up next" panel stays hidden.
 * The panel shows when the credits start or 10 s before the end, whichever is first, and the
 * next episode starts 10 s later, or when the video ends if that's sooner.
 */
export function upNextCountdown(
  time: number,
  duration: number,
  creditsAt: number | null,
): number | null {
  if (!Number.isFinite(duration) || duration <= 0) {
    return null
  }
  // SVT often reports the credits as starting 5 s before the end, apparently a default for
  // episodes without a real marker, so never show the panel later than 10 s before the end
  const showAt = Math.max(0, Math.min(creditsAt ?? duration, duration - COUNTDOWN_SECONDS))
  if (time < showAt) {
    return null
  }
  const startAt = Math.min(showAt + COUNTDOWN_SECONDS, duration)
  return Math.max(0, Math.ceil(startAt - time))
}
