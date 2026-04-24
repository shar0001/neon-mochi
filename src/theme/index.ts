/**
 * Neon Mochi - Design System (Luxury Minimalist)
 */

export const colors = {
  background: '#F9F9F7', // Changed from dark to Warm White (Background)
  textMain: '#2D2D2D', // Changed from light to Charcoal Grey (Text)
  stone: '#888888', // Subtle text
  electricMint: '#00C875', // Calmer mint
  success: '#00C875',
  warning: '#F59E0B', // Amber
  danger: '#EF4444', // Red
  neonPurple: '#A78BFA',
  neonBlue: '#38BDF8',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 28,
  '3xl': 36,
  '4xl': 48,
  '5xl': 64,
};

export const layout = {
  screenPadding: 20,
  tabBarHeight: 80,
  radius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
};

export const textStyles = {
  screenTitle: {
    fontSize: 28,
    fontWeight: '800' as const,
    letterSpacing: -0.5,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    letterSpacing: -0.2,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
  },
  label: {
    fontSize: 12,
    fontWeight: '600' as const,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400' as const,
  },
  amount: {
    fontSize: 32,
    fontWeight: '900' as const,
    letterSpacing: -1,
  },
  amountSmall: {
    fontSize: 22,
    fontWeight: '800' as const,
    letterSpacing: -0.5,
  },
};
