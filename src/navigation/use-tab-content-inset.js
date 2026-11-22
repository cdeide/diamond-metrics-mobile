import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { TAB_BAR_HEIGHT, getTabBarBottom } from './tab-bar-layout'

// Add clearance inside scroll content, so the viewport still extends behind the bar.
export default function useTabContentInset() {
  const { bottom } = useSafeAreaInsets()
  return TAB_BAR_HEIGHT + getTabBarBottom(bottom) + 16
}
