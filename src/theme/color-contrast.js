function luminance(hex) {
  const channels = hex
    .slice(1)
    .match(/../g)
    .map((channel) => {
      const value = parseInt(channel, 16) / 255
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    })
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
}

export function teamHighlightColor(team, dark) {
  return (dark ? team?.secondaryColor : team?.mainColor) ?? null
}

export function contrastRatio(first, second) {
  const values = [luminance(first), luminance(second)]
  return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05)
}

// Preserve exact brand ink; add a neutral backing only when it needs contrast.
export function teamColorBackdrop(color, surface, minimumContrast = 4.5) {
  if (!color || contrastRatio(color, surface) >= minimumContrast) return 'transparent'
  return contrastRatio(color, '#FFFFFF') >= contrastRatio(color, '#000000') ? '#FFFFFF' : '#000000'
}
