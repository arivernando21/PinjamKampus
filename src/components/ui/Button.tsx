import { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
} from 'react-native';

import { COLORS } from '../../constants/colors';
import { RADIUS, SPACING, SIZES } from '../../constants/spacing';
import { FONTS, FONT_SIZE } from '../../constants/typography';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  icon?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
};

export default function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
}: ButtonProps) {
  const textColor =
    variant === 'primary'
      ? COLORS.white
      : variant === 'secondary'
        ? COLORS.textPrimary
        : COLORS.primary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{
        disabled: disabled || loading,
        busy: loading,
      }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles.pressed,
        (disabled || loading) && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          <Text style={[styles.label, { color: textColor }]}>
            {title}
          </Text>

          {icon}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: SIZES.buttonHeight,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
  },

  primary: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  secondary: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },

  outline: {
    backgroundColor: COLORS.transparent,
    borderColor: COLORS.primary,
  },

  ghost: {
    backgroundColor: COLORS.transparent,
    borderColor: COLORS.transparent,
  },

  label: {
    fontFamily: FONTS.bold,
    fontSize: FONT_SIZE.button,
    textAlign: 'center',
    flexShrink: 1,
  },

  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  disabled: {
    opacity: 0.5,
  },
});
