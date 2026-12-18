import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Fonts, Guild, Spacing } from '../../constants/theme';

const DOT = 3;

const VARIANTS = {
  gold: {
    face: Guild.gold,
    light: Guild.goldLight,
    dark: Guild.goldDark,
    text: Guild.goldText,
  },
  indigo: {
    face: Guild.indigo,
    light: Guild.indigoLight,
    dark: Guild.indigoDark,
    text: Guild.windowText,
  },
};

interface Props {
  label: string;
  onPress: () => void;
  variant?: keyof typeof VARIANTS;
  style?: StyleProp<ViewStyle>;
}

/** 押すと1ドット沈むボタン */
export function PixelButton({
  label,
  onPress,
  variant = 'gold',
  style,
}: Props) {
  const c = VARIANTS[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.button, style]}
    >
      {({ pressed }) => (
        <>
          <View style={styles.outlineTall} />
          <View style={styles.outlineWide} />
          <View style={[styles.face, { backgroundColor: c.face }]}>
            <View
              style={[
                styles.light,
                { backgroundColor: pressed ? c.dark : c.light },
              ]}
            />
            <Text
              style={[
                styles.label,
                { color: c.text },
                pressed && styles.labelPressed,
              ]}
            >
              {label}
            </Text>
            <View
              style={[
                styles.dark,
                { backgroundColor: pressed ? c.face : c.dark },
              ]}
            />
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { padding: DOT, minHeight: 54 },
  outlineTall: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: DOT,
    right: DOT,
    backgroundColor: Guild.outline,
  },
  outlineWide: {
    position: 'absolute',
    top: DOT,
    bottom: DOT,
    left: 0,
    right: 0,
    backgroundColor: Guild.outline,
  },
  face: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  light: { position: 'absolute', top: 0, left: 0, right: 0, height: DOT },
  dark: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 5 },
  label: {
    fontFamily: Fonts.mono,
    fontSize: Fonts.pixel.md,
    lineHeight: 24,
    textAlign: 'center',
  },
  labelPressed: { transform: [{ translateY: DOT }] },
});
