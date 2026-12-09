import { createContext, useContext, useEffect, useState } from 'react';
import * as RippleHook from 'use-ripple-hook';

import { flagsHooks } from '@/hooks/flags-hooks';
import { colorsUtils } from '@/lib/color-utils';

type Theme = 'midnight' | 'darker' | 'dark' | 'light' | 'system';

type ResolvedTheme = 'dark' | 'light';
type ThemePreset = 'midnight' | 'darker' | 'dark' | 'light';

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  isDark: boolean;
  setTheme: (theme: Theme) => void;
  setThemeWithoutPersisting: (theme: Theme) => void;
  forceLightMode: boolean;
  setForceLightMode: (value: boolean) => void;
};

const initialState: ThemeProviderState = {
  theme: 'dark',
  resolvedTheme: 'dark',
  isDark: true,
  setTheme: () => null,
  setThemeWithoutPersisting: () => null,
  forceLightMode: false,
  setForceLightMode: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

const setFavicon = (url: string) => {
  document.querySelectorAll("link[rel*='icon']").forEach((el) => el.remove());
  const link = document.createElement('link');
  link.rel = 'icon';
  link.href = url;
  document.head.appendChild(link);
};

const systemThemeQuery = '(prefers-color-scheme: dark)';

const getSystemTheme = (): ResolvedTheme =>
  window.matchMedia(systemThemeQuery).matches ? 'dark' : 'light';

const isValidTheme = (value: string | null): value is Theme =>
  value === 'midnight' ||
  value === 'darker' ||
  value === 'dark' ||
  value === 'light' ||
  value === 'system';

export function ThemeProvider({
  children,
  defaultTheme = 'dark',
  storageKey = 'ap-ui-theme',
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem(storageKey);
    return isValidTheme(saved) ? saved : defaultTheme;
  });
  const [forceLightMode, setForceLightMode] = useState(false);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme);
  const branding = flagsHooks.useWebsiteBranding();
  const effectivePreset: ThemePreset = forceLightMode
    ? 'light'
    : theme === 'system'
    ? systemTheme
    : theme;
  const resolvedTheme: ResolvedTheme =
    effectivePreset === 'light' ? 'light' : 'dark';

  useEffect(() => {
    const mediaQuery = window.matchMedia(systemThemeQuery);
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);
  useEffect(() => {
    if (!branding) {
      console.warn('Website brand is not defined');
      return;
    }
    const root = window.document.documentElement;

    root.classList.remove(
      'light',
      'dark',
      'theme-light',
      'theme-dark',
      'theme-darker',
      'theme-midnight',
    );
    document.title = branding.websiteName;
    const primaryHsl = colorsUtils.hexToHslString(branding.colors.primary.default);
    document.documentElement.style.setProperty('--primary', primaryHsl);
    document.documentElement.style.setProperty('--sidebar-primary', primaryHsl);

    setFavicon(branding.logos.favIconUrl);
    switch (resolvedTheme) {
      case 'light': {
        document.documentElement.style.setProperty(
          '--primary-100',
          colorsUtils.hexToHslString(branding.colors.primary.light),
        );
        document.documentElement.style.setProperty(
          '--primary-300',
          colorsUtils.hexToHslString(branding.colors.primary.dark),
        );
        break;
      }
      case 'dark': {
        document.documentElement.style.setProperty(
          '--primary-100',
          colorsUtils.hexToHslString(branding.colors.primary.dark),
        );
        document.documentElement.style.setProperty(
          '--primary-300',
          colorsUtils.hexToHslString(branding.colors.primary.light),
        );
        break;
      }
      default:
        break;
    }

    root.classList.add(resolvedTheme, `theme-${effectivePreset}`);
  }, [theme, branding, forceLightMode, systemTheme, effectivePreset, resolvedTheme]);

  const value = {
    theme,
    resolvedTheme,
    isDark: resolvedTheme === 'dark',
    setTheme: (nextTheme: Theme) => {
      localStorage.setItem(storageKey, nextTheme);
      setTheme(nextTheme);
    },
    setThemeWithoutPersisting: setTheme,
    forceLightMode,
    setForceLightMode,
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined)
    throw new Error('useTheme must be used within a ThemeProvider');

  return context;
};

export const useApRipple = () => {
  const { isDark } = useTheme();
  return RippleHook.default({
    color: isDark
      ? 'rgba(233, 233, 233, 0.2)'
      : 'rgba(155, 155, 155, 0.2)',
    cancelAutomatically: true,
  });
};
