/**
 * Format elapsed milliseconds into MM:SS.s (or HH:MM:SS.s past an hour).
 * Pass decimals = 2 for hundredths of a second (MM:SS.ss / HH:MM:SS.ss).
 */
export function formatTime(ms, decimals = 1) {
  const safeMs = Math.max(0, Math.floor(ms))
  const divisor = decimals === 2 ? 10 : 100
  const fracScale = decimals === 2 ? 100 : 10

  const totalUnits = Math.floor(safeMs / divisor)
  const frac = totalUnits % fracScale
  const totalSeconds = Math.floor(totalUnits / fracScale)

  const seconds = totalSeconds % 60
  const totalMinutes = Math.floor(totalSeconds / 60)
  const minutes = totalMinutes % 60
  const hours = Math.floor(totalMinutes / 60)

  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  const ff = String(frac).padStart(decimals, '0')

  if (hours > 0) {
    const hh = String(hours).padStart(2, '0')
    return `${hh}:${mm}:${ss}.${ff}`
  }

  return `${mm}:${ss}.${ff}`
}

/**
 * Format a wall-clock epoch timestamp into a short local time string (e.g. 22:18:04).
 */
export function formatClockTime(epochMs) {
  if (typeof epochMs !== 'number' || !Number.isFinite(epochMs)) return ''
  try {
    return new Date(epochMs).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
  } catch {
    return ''
  }
}
