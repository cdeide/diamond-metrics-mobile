export const TAB_BAR_HEIGHT = 64

export function getTabBarBottom(bottomInset) {
  // Sit closer to the bottom while leaving space above the home indicator.
  return Math.max(bottomInset - 12, 12)
}
