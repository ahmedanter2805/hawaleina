/**
 * Centralized HAWALEINA Design System Tokens.
 * All colors, radii, shadows, spacing, and typography derive from here.
 */
export const theme = {
  colors: {
    bgCream: '#FAF5EA',
    cardSand: '#EFE2CC',
    cardSandLight: '#F6EDE0',
    surface: '#FFFFFF',
    primaryBrown: '#8B5E3C',
    primaryBrownHover: '#744D30',
    darkBrown: '#4A3426',
    terracotta: '#C0703A',
    terracottaHover: '#A85D2B',
    bodyText: '#2E2118',
    mutedText: '#6B5B4B',
    border: '#E3D3BC',
    divider: '#EDE0CE',
    success: '#2E7D4F',
    successSoft: '#E6F4EC',
    danger: '#B83B3B',
    dangerSoft: '#FCECEC',
    warning: '#B55B24',
    warningSoft: '#FFF1E6',
    lostBg: '#FCEEE3',
    lostText: '#B55B24',
    foundBg: '#E6F4EC',
    foundText: '#2E7D4F',
  },
  radii: {
    sm: '8px',
    md: '12px',
    card: '16px',
    lg: '20px',
    pill: '9999px',
  },
  shadows: {
    soft: '0 2px 10px rgba(74, 52, 38, 0.06)',
    card: '0 8px 24px rgba(74, 52, 38, 0.08)',
    elevated: '0 14px 36px rgba(74, 52, 38, 0.12)',
  },
  spacing: {
    pageMaxWidth: '1120px',
    sectionGap: '24px',
    cardPadding: '20px',
  },
  typography: {
    fontSans:
      "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontArabic: "'Cairo', system-ui, -apple-system, sans-serif",
  },
} as const;

export type AppTheme = typeof theme;
