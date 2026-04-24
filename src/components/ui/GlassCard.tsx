import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { spacing, layout } from '@/theme';

type Variant = 'default' | 'mint' | 'elevated' | 'dark';

interface GlassCardProps {
  children: React.ReactNode;
  variant?: Variant;
  style?: ViewStyle | ViewStyle[];
  padding?: number;
}

const VARIANT_STYLES: Record<Variant, ViewStyle> = {
  default: {
    backgroundColor: '#FFFFFF',
    borderColor: '#F0F0EE',
  },
  mint: {
    backgroundColor: 'rgba(0, 200, 117, 0.04)',
    borderColor: 'rgba(0, 200, 117, 0.1)',
  },
  elevated: {
    backgroundColor: '#FFFFFF',
    borderColor: '#EFEFEF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  dark: {
    backgroundColor: '#F3F3F0',
    borderColor: '#E5E5E5',
  },
};

export function GlassCard({
  children,
  variant = 'default',
  style,
  padding = spacing.xl,
}: GlassCardProps) {
  return (
    <View
      style={[
        styles.base,
        VARIANT_STYLES[variant],
        { padding },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: layout.radius.xl,
    borderWidth: 1,
    marginBottom: spacing.xl,
  },
});
