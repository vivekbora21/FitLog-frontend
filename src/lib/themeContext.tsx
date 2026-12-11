'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setPreference: (pref: ThemePreference) => void;
  toggleTheme: () => void;
}

const STORAGE_KEY = 'fitlog_theme_preference';

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyThemeToDocument(pref: ThemePreference): ResolvedTheme {
  const resolved: ResolvedTheme = pref === 'system' ? getSystemTheme() : pref;
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    if (pref === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', pref);
    }
    root.style.colorScheme = resolved;
  }
  return resolved;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preference, setPreferenceState] = useState<ThemePreference>('system');
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('light');

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      let initial: ThemePreference = 'system';
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
          initial = saved;
        }
      } catch {
        // ignore storage errors
      }
      setPreferenceState(initial);
      setResolvedTheme(applyThemeToDocument(initial));
    });

    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) {
      return () => {
        active = false;
      };
    }
    const onChange = () => {
      setPreferenceState((cur) => {
        if (cur === 'system') {
          setResolvedTheme(applyThemeToDocument('system'));
        }
        return cur;
      });
    };
    mq.addEventListener?.('change', onChange);
    return () => {
      active = false;
      mq.removeEventListener?.('change', onChange);
    };
  }, []);

  const setPreference = useCallback((pref: ThemePreference) => {
    setPreferenceState(pref);
    try {
      window.localStorage.setItem(STORAGE_KEY, pref);
    } catch {
      // ignore storage errors
    }
    setResolvedTheme(applyThemeToDocument(pref));
  }, []);

  const toggleTheme = useCallback(() => {
    setPreference(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setPreference]);

  return (
    <ThemeContext.Provider value={{ preference, resolvedTheme, setPreference, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      preference: 'system',
      resolvedTheme: 'light',
      setPreference: () => {},
      toggleTheme: () => {},
    };
  }
  return ctx;
}
