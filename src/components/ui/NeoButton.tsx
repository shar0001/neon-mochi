import React from 'react';
import { Pressable, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { colors, layout, spacing } from '@/theme';

type Variant = 'primary' | 'secondary' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface NeoButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  disabled?: boolean;
}

const VARIANT_BG: Record<Variant, string> = {
  primary: colors.electricMint,
  secondary: 'rgba(255, 255, 255, 0.08)',
  danger: 'rgba(255, 107, 107, 0.15)',
};

const VARIANT_TEXT: Record<Variant, string> = {
  primary: '#0A0A0A',
  secondary: colors.textMain,
  danger: colors.danger,
};

const VARIANT_BORDER: Record<Variant, string> = {
  primary: 'transparent',
  secondary: 'rgba(255, 255, 255, 0.12)',
  danger: 'rgba(255, 107, 107, 0.3)',
};

const SIZE_PADDING: Record<Size, { paddingHorizontal: number; paddingVertical: number }> = {
  sm: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  md: { paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  lg: { paddingHorizontal: spacing['2xl'], paddingVertical: spacing.lg },
};

const SIZE_FONT: Record<Size, number> = {
  sm: 13,
  md: 15,
  lg: 17,
};

export function NeoButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
}: NeoButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        SIZE_PADDING[size],
        {
          backgroundColor: disabled ? 'rgba(255,255,255,0.05)' : VARIANT_BG[variant],
          borderColor: disabled ? 'rgba(255,255,255,0.06)' : VARIANT_BORDER[variant],
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            fontSize: SIZE_FONT[size],
            color: disabled ? colors.stone : VARIANT_TEXT[variant],
            fontWeight: variant === 'primary' ? '700' : '600',
          },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: layout.radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    textAlign: 'center',
  },
});
