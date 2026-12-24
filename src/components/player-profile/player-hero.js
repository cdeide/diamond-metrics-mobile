import React, { useState } from 'react'
import { Image, Pressable, ScrollView, View, useWindowDimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { AppText } from '../themed'
import EntityImage from '../entity-image'
import { ageFromDate, roleLabels } from '../../services/player-profile'
import { teamDisplayName } from '../../constants/team-colors'
import { playerPhotos } from './player-photos'
import { SourceLink } from './source-link'
import { createHeroStyles } from './styles'
import { createAppTheme } from '../../theme/tokens'

function Grade({ label, styles, overall = false }) {
  return (
    <View
      accessible
      accessibilityLabel={`${label} grade pending`}
      style={[styles.grade, overall && styles.overall]}
    >
      <AppText style={[styles.gradeValue, overall && styles.overallInk]}>—</AppText>
      <AppText style={[styles.gradeLabel, overall && styles.overallInk]}>{label}</AppText>
    </View>
  )
}

export default function PlayerHero({ player, team, modes, onOpenTeam }) {
  const styles = React.useMemo(
    () => createHeroStyles(createAppTheme('dark', team?.secondaryColor)),
    [team?.secondaryColor],
  )
  const { width, fontScale } = useWindowDimensions()
  const [photoFailed, setPhotoFailed] = useState(false)
  const [showCredit, setShowCredit] = useState(false)
  const photo = playerPhotos[player.mlb_id]
  const hasPhoto = photo && !photoFailed
  const teamName = team ? teamDisplayName(team) : 'Team profile'
  const large = width >= 650
  const longSurname = player.last_name.split(/[\s-]+/).some((part) => part.length >= 8)
  const stacked = fontScale > 1.5 || width < 320
  const bio = [
    ['Bats', player.bats],
    ['Throws', player.throws],
    [
      'Height',
      player.height_inches
        ? `${Math.floor(player.height_inches / 12)}′ ${player.height_inches % 12}″`
        : null,
    ],
    ['Weight', player.weight_lbs ? `${player.weight_lbs} lb` : null],
    ['Age', ageFromDate(player.birth_date)],
  ]

  return (
    <View style={styles.hero}>
      <View style={[styles.lineup, large && styles.lineupWide, stacked && styles.stacked]}>
        <View
          style={[
            styles.photoFrame,
            { width: stacked ? '100%' : '34%' },
            large && styles.wideFrame,
          ]}
        >
          <View style={styles.photoWindow}>
            {hasPhoto ? (
              <Image
                source={photo.asset}
                accessibilityLabel={photo.caption}
                onError={() => setPhotoFailed(true)}
                resizeMode="cover"
                style={styles.photo}
              />
            ) : (
              <View style={[styles.jersey, { backgroundColor: team?.mainColor || '#283750' }]}>
                <View style={styles.fieldLine} />
                <View style={styles.innerFieldLine} />
                <AppText style={styles.monogram}>
                  {player.first_name?.[0]}
                  {player.last_name?.[0]}
                </AppText>
              </View>
            )}
            {hasPhoto && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Photo credit"
                accessibilityState={{ expanded: showCredit }}
                onPress={() => setShowCredit(!showCredit)}
                style={styles.photoInfo}
              >
                <View style={styles.infoDisc}>
                  <Ionicons name="information" color="white" size={13} />
                </View>
              </Pressable>
            )}
          </View>
          <View style={styles.nameplate}>
            <AppText style={styles.number}>#{player.jersey_number ?? '—'}</AppText>
            <AppText style={styles.club}>{team?.abbreviation || '—'}</AppText>
          </View>
        </View>
        <View style={[styles.identity, large && styles.identityWide]}>
          <AppText style={styles.position}>
            {player.position === 'TWP' ? 'TWO-WAY PLAYER' : player.position}
          </AppText>
          <View
            accessible
            accessibilityRole="header"
            accessibilityLabel={`${player.first_name} ${player.last_name}`}
          >
            <AppText style={[styles.firstName, large && styles.firstNameWide]}>
              {player.first_name}
            </AppText>
            <AppText
              style={[
                styles.lastName,
                large && styles.lastNameWide,
                width < 380 && longSurname && styles.compactSurname,
              ]}
            >
              {player.last_name}
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`View ${teamName}`}
            onPress={onOpenTeam}
            style={styles.teamLink}
          >
            {team && (
              <EntityImage
                uri={team.logo_url}
                size={22}
                imagePadding={2}
                backgroundColor="transparent"
                team
              />
            )}
            <AppText style={styles.teamText}>{teamName}</AppText>
            <Ionicons name="chevron-forward" size={14} color={styles.position.color} />
          </Pressable>
          {modes.length > 0 && (
            <View style={styles.grades}>
              <Grade label="Overall" overall styles={styles} />
              {modes.map((mode) => (
                <Grade key={mode} label={roleLabels[mode]} styles={styles} />
              ))}
            </View>
          )}
        </View>
      </View>
      {showCredit && hasPhoto && (
        <View style={styles.credit}>
          <AppText style={styles.creditText}>{photo.caption} · Cropped for the card.</AppText>
          <View style={styles.creditLinks}>
            <SourceLink url={photo.source} label={photo.author} color="#EEEAF6" />
            <SourceLink url={photo.licenseUrl} label={photo.license} color="#EEEAF6" />
          </View>
        </View>
      )}
      {player.is_current_roster === false && (
        <AppText style={styles.rosterNote}>Last known team · Off the current 40-man roster</AppText>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.bio}
      >
        {bio.map(([label, value]) => (
          <View key={label} style={styles.bioItem}>
            <AppText style={styles.bioLabel}>{label}</AppText>
            <AppText style={styles.bioValue}>{value ?? '—'}</AppText>
          </View>
        ))}
      </ScrollView>
    </View>
  )
}
