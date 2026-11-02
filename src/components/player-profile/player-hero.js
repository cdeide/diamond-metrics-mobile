import React, { useState } from 'react'
import { Image, Pressable, View, useWindowDimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import EntityImage from '../entity-image'
import { AppText, Surface } from '../themed'
import { useAppTheme, useThemedStyles } from '../../theme/theme-context'
import { ageFromDate } from '../../services/player-profile'
import { createHeroStyles } from './styles'

export default function PlayerHero({ player, team, onOpenTeam }) {
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createHeroStyles)
  const { width } = useWindowDimensions()
  const [photoFailed, setPhotoFailed] = useState(false)
  const teamName = team ? `${team.city} ${team.name}` : 'Team profile'

  return (
    <Surface style={[styles.hero, width < 500 && styles.heroSmall]}>
      <View style={[styles.portrait, width < 500 && styles.portraitSmall]}>
        <AppText style={styles.watermark}>{player.jersey_number ?? 'DM'}</AppText>
        {player.photo_url && !photoFailed ? (
          <Image
            accessibilityLabel={`${player.first_name} ${player.last_name}`}
            source={{ uri: player.photo_url }}
            onError={() => setPhotoFailed(true)}
            style={styles.photo}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.silhouette}>
            <Ionicons name="person" size={width < 500 ? 76 : 124} color="#AAA2CC" />
            <AppText color="#DDD6FE" variant="label">
              PLAYER CARD
            </AppText>
          </View>
        )}
        <View style={styles.cardFooter}>
          <AppText color="#FFFFFF" variant="label">
            {team?.abbreviation || 'DM'} / {player.position}
          </AppText>
          <Ionicons name="diamond-outline" size={16} color="#DDD6FE" />
        </View>
      </View>
      <View style={styles.identity}>
        <AppText style={styles.firstName}>{player.first_name}</AppText>
        <AppText
          accessibilityRole="header"
          style={[styles.lastName, width < 500 && { fontSize: 28 }]}
        >
          {player.last_name}
        </AppText>
        <AppText color={theme.colors.accent} style={styles.position}>
          #{player.jersey_number ?? '—'} · {player.position}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`View ${teamName}`}
          onPress={onOpenTeam}
          style={styles.teamLink}
        >
          <EntityImage uri={team?.logo_url} label={`${teamName} logo`} size={32} team />
          <AppText style={styles.teamText}>{teamName}</AppText>
          <Ionicons name="chevron-forward" size={16} color={theme.colors.accent} />
        </Pressable>
        {player.is_current_roster === false && (
          <AppText variant="caption" color={theme.colors.textMuted}>
            Last known team · Not on a current 40-man roster
          </AppText>
        )}
        <View style={styles.bio}>
          {[
            [
              'HEIGHT',
              player.height_inches
                ? `${Math.floor(player.height_inches / 12)}′ ${player.height_inches % 12}″`
                : '—',
            ],
            ['WEIGHT', player.weight_lbs ? `${player.weight_lbs} lb` : '—'],
            ['AGE', ageFromDate(player.birth_date)],
            ['BATS / THROWS', `${player.bats || '—'} / ${player.throws || '—'}`],
          ].map(([label, value]) => (
            <View key={label} style={styles.bioItem}>
              <AppText variant="label" color={theme.colors.textMuted}>
                {label}
              </AppText>
              <AppText style={styles.bioValue}>{value}</AppText>
            </View>
          ))}
        </View>
      </View>
    </Surface>
  )
}
