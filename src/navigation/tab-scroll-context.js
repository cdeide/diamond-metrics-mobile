import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { useFocusEffect, useIsFocused } from '@react-navigation/native'
import { nextTabScrollState } from './tab-scroll-state'

const TabScrollContext = createContext(null)

export function TabScrollProvider({ children }) {
  const [compact, setCompact] = useState(false)
  const value = useMemo(() => ({ compact, setCompact }), [compact])
  return <TabScrollContext.Provider value={value}>{children}</TabScrollContext.Provider>
}

export function useTabScrollState() {
  return useContext(TabScrollContext)
}

export function useTabScroll() {
  const { setCompact } = useTabScrollState()
  const focused = useIsFocused()
  const scroll = useRef({ offset: 0, direction: 0, travel: 0, compact: false })

  useFocusEffect(
    useCallback(() => {
      scroll.current = { ...scroll.current, direction: 0, travel: 0, compact: false }
      setCompact(false)
    }, [setCompact]),
  )

  return useCallback(
    ({ nativeEvent }) => {
      if (!focused) return
      const { contentOffset, contentSize, layoutMeasurement } = nativeEvent
      scroll.current = nextTabScrollState(
        scroll.current,
        contentOffset.y,
        contentSize.height - layoutMeasurement.height,
      )
      setCompact(scroll.current.compact)
    },
    [focused, setCompact],
  )
}
