import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { getSetting, setSetting } from '../database/db';
import { LANGUAGES, TRANSLATIONS } from '../i18n/translations';

const LanguageContext = createContext(null);

function resolvePath(obj, key) {
  if (!obj || typeof key !== 'string') return undefined;
  const parts = key.split('.');
  let current = obj;
  for (const part of parts) {
    if (current == null || typeof current !== 'object') {
      return undefined;
    }
    current = current[part];
  }
  return current;
}

function interpolate(str, params) {
  if (!params || typeof str !== 'string') return str;
  return str.replace(/\{(\w+)\}/g, (_, token) =>
    params[token] !== undefined ? String(params[token]) : `{${token}}`
  );
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState('en');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadLanguage() {
      try {
        const saved = await getSetting('language', 'en');
        if (saved && TRANSLATIONS[saved]) {
          setLanguageState(saved);
        }
      } catch (err) {
        console.warn('Error loading language:', err);
      } finally {
        setIsLoaded(true);
      }
    }
    loadLanguage();
  }, []);

  const setLanguage = useCallback(async (code) => {
    if (!TRANSLATIONS[code]) return;
    setLanguageState(code);
    try {
      await setSetting('language', code);
    } catch (err) {
      console.warn('Failed to persist language:', err);
    }
  }, []);

  const t = useCallback(
    (key, params) => {
      const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
      let value = resolvePath(dict, key);
      if (value === undefined) {
        value = resolvePath(TRANSLATIONS.en, key);
      }
      if (typeof value === 'string') {
        return interpolate(value, params);
      }
      return value !== undefined ? value : key;
    },
    [language]
  );

  const formatShortDate = useCallback(
    (date) => {
      const d = date instanceof Date ? date : new Date(date);
      const weekdays = t('calendar.weekdaysLong');
      const monthsShort = t('calendar.monthsShort');
      const weekday = Array.isArray(weekdays) ? weekdays[d.getDay()] : '';
      const month = Array.isArray(monthsShort) ? monthsShort[d.getMonth()] : '';
      return `${weekday}, ${month} ${d.getDate()}`;
    },
    [t]
  );

  const formatLongDate = useCallback(
    (date) => {
      const d = date instanceof Date ? date : new Date(date);
      return `${formatShortDate(d)}, ${d.getFullYear()}`;
    },
    [formatShortDate]
  );

  const languageMeta = useMemo(
    () => LANGUAGES.find((item) => item.code === language) || LANGUAGES[0],
    [language]
  );

  const value = useMemo(
    () => ({
      language,
      languageMeta,
      languages: LANGUAGES,
      setLanguage,
      t,
      formatShortDate,
      formatLongDate,
      isLoaded,
    }),
    [language, languageMeta, setLanguage, t, formatShortDate, formatLongDate, isLoaded]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
