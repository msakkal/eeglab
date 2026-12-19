// Durations are in recording seconds. Point markers have no duration and
// continuous patterns have no scheduled end (Infinity).
export function eventOverlapsWindow(event, start, end = Infinity) {
  if (event.t > end) return false
  return event.durationS > 0 ? event.t + event.durationS > start : event.t >= start
}
