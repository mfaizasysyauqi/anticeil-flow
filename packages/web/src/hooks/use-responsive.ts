import * as React from 'react';

export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export type DeviceMode = 'mobile' | 'tablet' | 'desktop';

export const DEVICE_MEDIA_QUERIES = {
  mobile: `(max-width: ${BREAKPOINTS.md - 1}px)`,
  tablet: `(min-width: ${BREAKPOINTS.md}px) and (max-width: ${BREAKPOINTS.lg - 1}px)`,
  desktop: `(min-width: ${BREAKPOINTS.lg}px)`,
  smallScreen: `(max-width: ${BREAKPOINTS.lg - 1}px)`,
  touch: '(pointer: coarse)',
} as const;

/**
 * Centralized overlay & popup size presets so dialogs, sheets, drawers, and popovers
 * remain 100% responsive across Mobile (< 768px), Tablet (768px-1023px), and Desktop (>= 1024px)
 * without hardcoded width duplication.
 */
export const DIALOG_SIZES = {
  sm: 'w-[calc(100vw-1.5rem)] sm:w-full sm:max-w-[440px]',
  md: 'w-[calc(100vw-1.5rem)] sm:w-full sm:max-w-[520px]',
  mdLg: 'w-[calc(100vw-1.5rem)] sm:w-full sm:max-w-[450px] lg:max-w-[650px]',
  wide: 'w-[calc(100vw-1.5rem)] sm:w-full sm:max-w-[700px]',
  lg: 'w-[calc(100vw-1.5rem)] sm:w-[95vw] sm:max-w-[750px]',
  xl: 'w-[calc(100vw-1.5rem)] sm:w-[95vw] sm:max-w-[1140px]',
} as const;

export const SHEET_SIZES = {
  sm: 'w-[calc(100vw-1.5rem)] max-w-full sm:w-full sm:max-w-sm',
  md: 'w-[calc(100vw-1rem)] max-w-full sm:w-[480px] sm:max-w-[480px]',
  lg: 'w-[calc(100vw-1rem)] max-w-full sm:w-[600px] sm:max-w-[600px]',
} as const;

export const DRAWER_SIZES = {
  md: 'w-[calc(100vw-1rem)] max-w-full sm:w-[460px] sm:max-w-[460px]',
  lg: 'w-[calc(100vw-1rem)] max-w-full sm:w-[500px] sm:max-w-[500px]',
} as const;

export const POPOVER_SIZES = {
  default: 'w-72 max-w-[calc(100vw-1rem)]',
  lg: 'w-[400px] max-w-[calc(100vw-1rem)]',
} as const;

export function getDeviceMode(width: number): DeviceMode {
  if (width < BREAKPOINTS.md) return 'mobile';
  if (width < BREAKPOINTS.lg) return 'tablet';
  return 'desktop';
}

export function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < BREAKPOINTS.md;
}

export function isDesktopViewport(): boolean {
  if (typeof window === 'undefined') return true;
  return window.innerWidth >= BREAKPOINTS.lg;
}

export type ResponsiveState = {
  deviceMode: DeviceMode;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isSmallScreen: boolean;
  isTouch: boolean;
  width: number;
};

export function useResponsive(): ResponsiveState {
  const [state, setState] = React.useState<ResponsiveState>(() => {
    if (typeof window === 'undefined') {
      return {
        deviceMode: 'desktop',
        isMobile: false,
        isTablet: false,
        isDesktop: true,
        isSmallScreen: false,
        isTouch: false,
        width: BREAKPOINTS.xl,
      };
    }
    const width = window.innerWidth;
    const isTouch = window.matchMedia(DEVICE_MEDIA_QUERIES.touch).matches;
    const deviceMode = getDeviceMode(width);
    return {
      deviceMode,
      isMobile: deviceMode === 'mobile',
      isTablet: deviceMode === 'tablet',
      isDesktop: deviceMode === 'desktop',
      isSmallScreen: deviceMode !== 'desktop',
      isTouch,
      width,
    };
  });

  React.useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleResize = () => {
      const width = window.innerWidth;
      const isTouch = window.matchMedia(DEVICE_MEDIA_QUERIES.touch).matches;
      const deviceMode = getDeviceMode(width);
      setState({
        deviceMode,
        isMobile: deviceMode === 'mobile',
        isTablet: deviceMode === 'tablet',
        isDesktop: deviceMode === 'desktop',
        isSmallScreen: deviceMode !== 'desktop',
        isTouch,
        width,
      });
    };

    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return state;
}

/**
 * Backward-compatible helper for legacy components
 */
export function useIsMobile(): boolean {
  return useResponsive().isMobile;
}

export function useIsSmallScreen(): boolean {
  return useResponsive().isSmallScreen;
}
