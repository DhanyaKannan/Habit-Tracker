import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { lightTheme, darkTheme } from '../constants/theme';
import { getSetting, setSetting } from '../database/db';
import { buildPremiumTheme, isThemeColor } from '../utils/premiumTheme';
import { usePremium } from './premiumState';

const ThemeContext = createContext(null);
const PREMIUM_THEME_KEY = 'premium_theme';

export function ThemeProvider({ children }) {
  const { hasPlus } = usePremium();
  const [themeMode, setThemeModeState] = useState('light');
  const [premiumTheme, setPremiumTheme] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadTheme() {
      try {
        const saved = await getSetting('theme', 'light');
        if (saved === 'dark' || saved === 'light') setThemeModeState(saved);

        const premium = JSON.parse(await getSetting(PREMIUM_THEME_KEY, 'null'));
        if (premium && isThemeColor(premium.color) && ['photo', 'custom'].includes(premium.source)) {
          setPremiumTheme(premium);
        }
      } catch (err) {
        console.warn('Error loading theme:', err);
      } finally {
        setIsLoaded(true);
      }
    }
    loadTheme();
  }, []);

  const toggleTheme = async () => {
    const nextMode = themeMode === 'light' ? 'dark' : 'light';
    setThemeModeState(nextMode);
    try {
      await setSetting('theme', nextMode);
    } catch (err) {
      console.warn('Failed to persist theme:', err);
    }
  };

  const applyPremiumTheme = async (source, color) => {
    if (!hasPlus || !isThemeColor(color) || !['photo', 'custom'].includes(source)) return;
    const next = { source, color: color.toUpperCase() };
    await setSetting(PREMIUM_THEME_KEY, JSON.stringify(next));
    setPremiumTheme(next);
  };

  const restoreFreeTheme = async () => {
    await setSetting(PREMIUM_THEME_KEY, 'null');
    setPremiumTheme(null);
  };

  // The free light/dark preference always stays available as the base and fallback.
  const activePremiumTheme = hasPlus ? premiumTheme : null;
  const base = themeMode === 'dark' ? darkTheme : lightTheme;
  const colors = useMemo(() => activePremiumTheme
    ? buildPremiumTheme(base, activePremiumTheme.color)
    : base, [base, activePremiumTheme]);

  return (
    <ThemeContext.Provider value={{
      themeMode,
      isDark: themeMode === 'dark',
      colors,
      toggleTheme,
      isLoaded,
      activePremiumTheme,
      applyPremiumTheme,
      restoreFreeTheme,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
