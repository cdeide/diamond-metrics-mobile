export function nextTabScrollState(previous, offset, maxOffset) {
  const clampedOffset = Math.max(0, Math.min(offset, Math.max(0, maxOffset)))
  const delta = clampedOffset - previous.offset
  const direction = Math.sign(delta)
  const travel =
    direction === previous.direction ? previous.travel + Math.abs(delta) : Math.abs(delta)
  let compact = previous.compact
  if (clampedOffset <= 8) compact = false
  else if (travel >= 16) compact = direction > 0

  return {
    offset: clampedOffset,
    direction,
    travel: compact !== previous.compact ? 0 : travel,
    compact,
  }
}
