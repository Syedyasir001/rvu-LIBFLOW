import React from 'react';
import { ActivityIndicator, StyleSheet, View, Text } from 'react-native';
import { appColors } from '../theme';

export function AppSplash() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>RVUlibflow</Text>
      <ActivityIndicator size="large" color={appColors.accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: appColors.background,
    gap: 20,
  },
  logo: {
    color: appColors.accent,
    fontSize: 32,
    fontWeight: '800',
  },
});
