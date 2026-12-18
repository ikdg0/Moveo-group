import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { useTheme } from '../hooks/useTheme';

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'gold' | 'outline' | 'ghost';
  style?: ViewStyle;
}

export function PrimaryButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  variant = 'gold',
  style,
}: Props): React.ReactElement {
  const { color, font, radius, spacing, isDark } = useTheme();
  const isInactive = disabled || loading;

  const base: ViewStyle = {
    minHeight: 54,
    paddingVertical: 12,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  };
  const variantStyle: ViewStyle =
    variant === 'gold'
      ? { backgroundColor: color.gold }
      : variant === 'outline'
        ? { backgroundColor: 'transparent', borderWidth: 1, borderColor: color.gold }
        : { backgroundColor: 'transparent' };

  const labelColor = variant === 'gold' ? color.onGold : color.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isInactive, busy: loading }}
      onPress={() => {
        if (variant === 'gold') void Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      disabled={isInactive}
      style={({ pressed }) => [
        base,
        variantStyle,
        isInactive && styles.disabled,
        pressed && !isInactive && styles.pressed,
        style,
      ]}
    >
      {variant === 'gold' && isDark && (
        <LinearGradient
          pointerEvents="none"
          colors={['#F1DCB7', '#D3B17E']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: radius.md }]}
        />
      )}
      {loading ? (
        <ActivityIndicator color={variant === 'gold' ? color.onGold : color.gold} />
      ) : (
        <Text
          style={{
            fontSize: 17,
            fontFamily: variant === 'ghost' ? undefined : font.display,
            textAlign: 'center',
            color: labelColor,
          }}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
