import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { LanguageProvider } from './src/context/LanguageContext';
import { HabitProvider } from './src/context/HabitContext';
import { PremiumProvider } from './src/context/PremiumProvider';
import AppNavigator from './src/navigation/AppNavigator';

function RootApp() {
  const { colors, isDark } = useTheme();

  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.background,
      card: colors.cardBackground,
      text: colors.textPrimary,
      border: colors.border,
      primary: colors.lavender,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar
        style={isDark ? 'light' : 'dark'}
        backgroundColor={colors.background}
      />
      <AppNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  useEffect(() => {
    SplashScreen.hide();
  }, []);

  return (
    <SafeAreaProvider>
      <PremiumProvider>
        <ThemeProvider>
          <LanguageProvider>
            <HabitProvider>
              <RootApp />
            </HabitProvider>
          </LanguageProvider>
        </ThemeProvider>
      </PremiumProvider>
    </SafeAreaProvider>
  );
}
