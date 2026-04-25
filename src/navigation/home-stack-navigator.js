import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import TeamsScreen from '../screens/teams-screen'
import PlayersScreen from '../screens/players-screen'
import PlayerDetailScreen from '../screens/player-detail-screen'

const Stack = createNativeStackNavigator()

export default function HomeStackNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Teams">
        <Stack.Screen
          name="Teams"
          component={TeamsScreen}
          options={{ title: 'MLB Teams' }}
        />
        <Stack.Screen
          name="Players"
          component={PlayersScreen}
          options={{ title: 'Team Roster' }}
        />
        <Stack.Screen
          name="PlayerDetail"
          component={PlayerDetailScreen}
          options={{ title: 'Player Stats' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  )
}