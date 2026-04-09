export const Colors = {
  primary: '#4CAF50',
  primaryLight: '#66BB6A',
  primaryDark: '#388E3C',
  primaryDeep: '#2E7D32',
  accent: '#76FF03',

  background: '#0D2818',
  backgroundMid: '#1A3C28',
  backgroundLight: '#264D38',
  surface: 'rgba(20, 60, 35, 0.85)',
  surfaceVariant: 'rgba(255, 255, 255, 0.06)',
  glass: 'rgba(255, 255, 255, 0.08)',
  glassHover: 'rgba(255, 255, 255, 0.12)',

  text: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.7)',
  textMuted: 'rgba(255, 255, 255, 0.5)',
  textDisabled: 'rgba(255, 255, 255, 0.3)',

  border: 'rgba(255, 255, 255, 0.12)',
  borderLight: 'rgba(255, 255, 255, 0.08)',

  error: '#EF5350',
  errorLight: 'rgba(239, 83, 80, 0.15)',
  warning: '#FFB74D',
  warningLight: 'rgba(255, 183, 77, 0.15)',
  success: '#66BB6A',
  successLight: 'rgba(102, 187, 106, 0.15)',
  info: '#42A5F5',
  infoLight: 'rgba(66, 165, 245, 0.15)',

  nft: '#66BB6A',
  nftLight: 'rgba(102, 187, 106, 0.15)',
  dutchBucket: '#FFB74D',
  dutchBucketLight: 'rgba(255, 183, 77, 0.15)',
  both: '#42A5F5',
  bothLight: 'rgba(66, 165, 245, 0.15)',
} as const;

export const Spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  jumbo: 48,
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
} as const;
