import { Platform, type TextStyle, type ViewStyle } from 'react-native';

/**
 * Zimflix v1.3 brand palette.
 * Green is primary. Zimbabwe flag colours and gold are selective accents.
 */
export const brand = {
  forest: '#063B20',
  forestDeep: '#031F11',
  emerald: '#07843E',
  lime: '#75F044',
  red: '#D71920',
  yellow: '#FFD21F',
  flagGreen: '#319208',
  white: '#FFFFFF',
  black: '#080B09',
  offwhite: '#F6FAF5',
  muted: '#A8C3B0',
  gold: '#D4AF37',
  goldLight: '#F6E7A8',
  goldDark: '#76540E',
} as const;

export type ThemeMode = 'system' | 'light' | 'dark';
export type ColorScheme = 'light' | 'dark';

export type ThemeColors = {
  background: string;
  backgroundAlt: string;
  surface: string;
  surfaceAlt: string;
  surfaceMuted: string;
  surfaceStrong: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primaryDeep: string;
  primarySoft: string;
  onPrimary: string;
  lime: string;
  onLime: string;
  gold: string;
  goldText: string;
  goldSoft: string;
  danger: string;
  dangerSoft: string;
  warning: string;
  warningSoft: string;
  success: string;
  successSoft: string;
  overlay: string;
  scrim: string;
  tabBar: string;
  tabBarBorder: string;
  input: string;
  placeholder: string;
  flagRed: string;
  flagYellow: string;
  flagGreen: string;
  flagWhite: string;
  flagBlack: string;
};

export type AppTheme = {
  scheme: ColorScheme;
  colors: ThemeColors;
  gradients: {
    hero: [string, string, string];
    card: [string, string];
    gold: [string, string];
    lime: [string, string];
    scrim: [string, string, string];
    lightHero: [string, string];
  };
  shadows: {
    card: ViewStyle;
    floating: ViewStyle;
  };
};

const lightColors: ThemeColors = {
  background: '#F6FAF5',
  backgroundAlt: '#EFF6EF',
  surface: '#FFFFFF',
  surfaceAlt: '#F9FCF8',
  surfaceMuted: '#EAF2E9',
  surfaceStrong: brand.forest,
  border: 'rgba(6, 59, 32, 0.12)',
  borderStrong: 'rgba(6, 59, 32, 0.22)',
  text: '#0A1A0F',
  textSecondary: '#455B4D',
  textMuted: '#6E8074',
  textInverse: '#F8FBF6',
  primary: brand.emerald,
  primaryDeep: brand.forest,
  primarySoft: '#DFF2E2',
  onPrimary: '#FFFFFF',
  lime: brand.lime,
  onLime: '#052514',
  gold: brand.gold,
  goldText: brand.goldDark,
  goldSoft: '#FBF3D8',
  danger: '#B8151C',
  dangerSoft: '#FCE8E8',
  warning: '#7A5B00',
  warningSoft: '#FFF4C7',
  success: brand.emerald,
  successSoft: '#DFF2E2',
  overlay: 'rgba(3, 22, 12, 0.56)',
  scrim: 'rgba(3, 15, 8, 0.82)',
  tabBar: 'rgba(255, 255, 255, 0.96)',
  tabBarBorder: 'rgba(6, 59, 32, 0.10)',
  input: '#F1F7F0',
  placeholder: '#7C8D80',
  flagRed: brand.red,
  flagYellow: brand.yellow,
  flagGreen: brand.flagGreen,
  flagWhite: brand.white,
  flagBlack: brand.black,
};

const darkColors: ThemeColors = {
  background: '#070B08',
  backgroundAlt: '#0A100C',
  surface: '#0D1711',
  surfaceAlt: '#101D15',
  surfaceMuted: '#13231A',
  surfaceStrong: '#082B18',
  border: 'rgba(235, 247, 238, 0.10)',
  borderStrong: 'rgba(235, 247, 238, 0.18)',
  text: '#F3F7F1',
  textSecondary: '#BDCBBF',
  textMuted: '#83968A',
  textInverse: '#07110B',
  primary: brand.lime,
  primaryDeep: brand.emerald,
  primarySoft: 'rgba(117, 240, 68, 0.12)',
  onPrimary: '#052514',
  lime: brand.lime,
  onLime: '#052514',
  gold: brand.goldLight,
  goldText: brand.goldLight,
  goldSoft: 'rgba(212, 175, 55, 0.14)',
  danger: '#FF7A7F',
  dangerSoft: 'rgba(215, 25, 32, 0.18)',
  warning: brand.yellow,
  warningSoft: 'rgba(255, 210, 31, 0.13)',
  success: brand.lime,
  successSoft: 'rgba(117, 240, 68, 0.12)',
  overlay: 'rgba(0, 0, 0, 0.64)',
  scrim: 'rgba(2, 8, 4, 0.88)',
  tabBar: 'rgba(10, 19, 13, 0.97)',
  tabBarBorder: 'rgba(235, 247, 238, 0.10)',
  input: '#112018',
  placeholder: '#7B8F82',
  flagRed: brand.red,
  flagYellow: brand.yellow,
  flagGreen: brand.flagGreen,
  flagWhite: brand.white,
  flagBlack: brand.black,
};

const cardShadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#03190D',
    shadowOpacity: 0.08,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
  },
  android: { elevation: 3 },
  default: {},
}) as ViewStyle;

const darkCardShadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#000000',
    shadowOpacity: 0.32,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
  },
  android: { elevation: 6 },
  default: {},
}) as ViewStyle;

const floatingShadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#000000',
    shadowOpacity: 0.22,
    shadowRadius: 26,
    shadowOffset: { width: 0, height: 12 },
  },
  android: { elevation: 18 },
  default: {},
}) as ViewStyle;

export const lightTheme: AppTheme = {
  scheme: 'light',
  colors: lightColors,
  gradients: {
    hero: [brand.forest, '#064E29', '#021A0D'],
    card: ['rgba(6, 59, 32, 0)', 'rgba(3, 22, 12, 0.88)'],
    gold: ['#F6E7A8', brand.gold],
    lime: [brand.lime, '#9AF56F'],
    scrim: ['rgba(3, 15, 8, 0)', 'rgba(3, 15, 8, 0.48)', 'rgba(3, 15, 8, 0.95)'],
    lightHero: ['#E9F7E7', '#F6FAF5'],
  },
  shadows: { card: cardShadow, floating: floatingShadow },
};

export const darkTheme: AppTheme = {
  scheme: 'dark',
  colors: darkColors,
  gradients: {
    hero: ['#0A3C22', '#072516', '#030A05'],
    card: ['rgba(3, 10, 6, 0)', 'rgba(3, 10, 6, 0.94)'],
    gold: ['#F6E7A8', '#B8912A'],
    lime: [brand.lime, '#9AF56F'],
    scrim: ['rgba(3, 10, 6, 0)', 'rgba(3, 10, 6, 0.55)', 'rgba(3, 10, 6, 0.97)'],
    lightHero: ['#0C2A1A', '#07110B'],
  },
  shadows: { card: darkCardShadow, floating: floatingShadow },
};

export const themes = { light: lightTheme, dark: darkTheme } as const;

export const fonts = {
  display: 'Manrope_800ExtraBold',
  displayBold: 'Manrope_700Bold',
  displaySemi: 'Manrope_600SemiBold',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodyBold: 'DMSans_700Bold',
  mono: 'DMMono_400Regular',
  monoMedium: 'DMMono_500Medium',
} as const;

const displayBase: TextStyle = {
  fontFamily: fonts.display,
  includeFontPadding: false,
};

export const type = {
  display: {
    ...displayBase,
    fontSize: 46,
    lineHeight: 48,
    letterSpacing: -2.2,
  } satisfies TextStyle,
  h1: {
    ...displayBase,
    fontSize: 34,
    lineHeight: 37,
    letterSpacing: -1.5,
  } satisfies TextStyle,
  h2: {
    ...displayBase,
    fontSize: 27,
    lineHeight: 31,
    letterSpacing: -1.1,
  } satisfies TextStyle,
  h3: {
    fontFamily: fonts.displayBold,
    fontSize: 21,
    lineHeight: 26,
    letterSpacing: -0.6,
    includeFontPadding: false,
  } satisfies TextStyle,
  title: {
    fontFamily: fonts.displaySemi,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.25,
    includeFontPadding: false,
  } satisfies TextStyle,
  body: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
    letterSpacing: 0.05,
  } satisfies TextStyle,
  bodyStrong: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0.05,
  } satisfies TextStyle,
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
  } satisfies TextStyle,
  labelStrong: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
  } satisfies TextStyle,
  caption: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 17,
    letterSpacing: 0.1,
  } satisfies TextStyle,
  eyebrow: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1.7,
    textTransform: 'uppercase',
  } satisfies TextStyle,
  mono: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 17,
    letterSpacing: 0.2,
  } satisfies TextStyle,
  monoSmall: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.9,
  } satisfies TextStyle,
  button: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0.2,
  } satisfies TextStyle,
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 44,
  huge: 64,
} as const;

export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 22,
  xl: 28,
  xxl: 36,
  pill: 999,
} as const;

export const layout = {
  screenPadding: 20,
  maxContentWidth: 760,
  tabBarHeight: 64,
  tabBarInset: 10,
  headerHeight: 56,
} as const;
