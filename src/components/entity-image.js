import React, { useState } from 'react'
import { Text, View } from 'react-native'
import { Image } from 'expo-image'
import { Ionicons } from '@expo/vector-icons'

export default function EntityImage({
  uri,
  label,
  size = 48,
  team = false,
  backgroundColor = team ? '#F4F4F5' : '#606871',
  imagePadding,
  fallbackLabel,
}) {
  const [failedUri, setFailedUri] = useState(null)
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 8,
        backgroundColor,
        padding: imagePadding ?? (team ? 5 : 0),
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {uri && failedUri !== uri ? (
        <Image
          source={{ uri }}
          accessibilityLabel={label}
          style={{ width: '100%', height: '100%' }}
          contentFit="contain"
          cachePolicy="memory-disk"
          onError={() => setFailedUri(uri)}
        />
      ) : fallbackLabel ? (
        <Text
          style={{ color: team ? '#27272A' : '#FFFFFF', fontWeight: '800', textAlign: 'center' }}
        >
          {fallbackLabel}
        </Text>
      ) : (
        <Ionicons
          name={team ? 'baseball-outline' : 'person'}
          size={size * 0.55}
          color={team ? '#52525B' : '#FFFFFF'}
          accessibilityLabel={label}
        />
      )}
    </View>
  )
}
