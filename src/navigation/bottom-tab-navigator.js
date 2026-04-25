import React from 'react'
import { Image } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { Ionicons } from '@expo/vector-icons'
import { theme } from '../styles/theme'
import HomeScreen from '../screens/home-screen'
import ProfileScreen from '../screens/profile-screen'

const Tab = createBottomTabNavigator()

export default function AppTabNavigator() {
    return (
        <NavigationContainer>
            <Tab.Navigator
                initialRouteName="Home"
                screenOptions={{
                    tabBarShowLabel: false,
                    headerTitle: 'Diamond Metrics',
                    headerLeft: () => (
                        <Image
                            source={require('../../assets/tmp_dm_logo.png')}
                            style={{ width: 40, height: 40, marginLeft: 15 }}
                            resizeMode="contain"
                        />
                    ),
                    headerStyle: {
                        backgroundColor: theme.surface,
                        borderBottomColor: theme.border,
                        height: 60,
                    },
                    headerTintColor: theme.text,
                    headerTitleStyle: {
                        fontWeight: 'bold',
                        fontSize: 16,
                        marginLeft: 10,
                    },
                    tabBarStyle: {
                        backgroundColor: theme.surface,
                        borderTopColor: theme.border,
                        paddingTop: 5,
                        paddingBottom: 5,
                        height: 50,
                    },
                    tabBarActiveTintColor: theme.accent,
                    tabBarInactiveTintColor: theme.textSecondary,
                }}
            >
                <Tab.Screen
                    name="Home"
                    component={HomeScreen}
                    options={{
                        tabBarIcon: ({ color, size }) => (
                            <Ionicons name="home" size={size} color={color} />
                        ),
                    }}
                />
                <Tab.Screen
                    name="Profile"
                    component={ProfileScreen}
                    options={{
                        tabBarIcon: ({ color, size }) => (
                            <Ionicons name="person" size={size} color={color} />
                        ),
                    }}
                />
            </Tab.Navigator>
        </NavigationContainer>
    )
}
