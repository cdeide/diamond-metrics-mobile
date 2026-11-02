import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import HomeScreen from '../screens/home-screen'
import PlayersScreen from '../screens/team-detail-screen'
import PlayerDetailScreen from '../screens/player-detail-screen'
import SearchScreen from '../screens/search-screen'
import ProfileScreen from '../screens/profile-screen'
import AppHeaderTitle from '../components/app-header-title'

const HomeStack = createNativeStackNavigator()
const SearchStack = createNativeStackNavigator()
const ProfileStack = createNativeStackNavigator()

export default function HomeStackNavigator() {
  return (
    <HomeStack.Navigator
      initialRouteName="Teams"
      screenOptions={({ route }) => ({
        ...createHeaderOptions(screenTitles[route.name]),
      })}
    >
      <HomeStack.Screen name="Teams" component={HomeScreen} options={{ title: 'MLB Teams' }} />
      <HomeStack.Screen
        name="Players"
        component={PlayersScreen}
        options={{ title: 'Team Profile', headerLeft: undefined, headerTitle: 'Team Profile' }}
      />
      <HomeStack.Screen
        name="PlayerDetail"
        component={PlayerDetailScreen}
        options={{ title: 'Player Profile', headerLeft: undefined, headerTitle: 'Player Profile' }}
      />
    </HomeStack.Navigator>
  )
}

export function SearchNavigator() {
  return (
    <SearchStack.Navigator>
      <SearchStack.Screen
        name="SearchScreen"
        component={SearchScreen}
        options={createHeaderOptions('Search')}
      />
      <SearchStack.Screen
        name="PlayerDetail"
        component={PlayerDetailScreen}
        options={{ title: 'Player Profile' }}
      />
      <SearchStack.Screen
        name="Players"
        component={PlayersScreen}
        options={{ title: 'Team Profile' }}
      />
    </SearchStack.Navigator>
  )
}

export function ProfileNavigator() {
  return (
    <ProfileStack.Navigator>
      <ProfileStack.Screen
        name="ProfileScreen"
        component={ProfileScreen}
        options={createHeaderOptions('Profile')}
      />
    </ProfileStack.Navigator>
  )
}

function createHeaderOptions(title) {
  return {
    headerBackVisible: true,
    headerLeft: () => <AppHeaderTitle title={title} />,
    headerShadowVisible: false,
    headerTitle: '',
  }
}

const screenTitles = {
  Teams: 'MLB Teams',
  Players: 'Team Roster',
  PlayerDetail: 'Player Stats',
}
