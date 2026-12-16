import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Guild } from '../../constants/theme';

const DOT = 3;

interface Props {
  children?: React.ReactNode;
  ring?: string;
  fill?: string;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

/** 角が1ドット欠けた二重枠のウィンドウ */
export function PixelFrame({
  children,
  ring = Guild.ring,
  fill = Guild.window,
  style,
  contentStyle,
}: Props) {
  const ringColor = { backgroundColor: ring };
  return (
    <View style={[styles.frame, style]}>
      <View style={styles.outlineTall} />
      <View style={styles.outlineWide} />
      <View style={[styles.ringTall, ringColor]} />
      <View style={[styles.ringWide, ringColor]} />
      <View style={[{ backgroundColor: fill }, contentStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { padding: DOT * 2 },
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
  ringTall: {
    position: 'absolute',
    top: DOT,
    bottom: DOT,
    left: DOT * 2,
    right: DOT * 2,
  },
  ringWide: {
    position: 'absolute',
    top: DOT * 2,
    bottom: DOT * 2,
    left: DOT,
    right: DOT,
  },
});
