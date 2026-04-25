import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import {theme} from "../styles/theme";

export default function HomeScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>Profile Screen</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.background,
    },
    text: {
        fontSize: 18,
        color: theme.text,
    },
})