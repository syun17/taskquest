import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Fonts, Guild } from '../../constants/theme';
import { QuestDifficulty } from '../../types';

const SEAL: Record<QuestDifficulty, { face: string; text: string }> = {
  F: { face: Colors.diffF, text: Guild.windowText },
  E: { face: Colors.diffE, text: Guild.outline },
  D: { face: Colors.diffD, text: Guild.windowText },
  C: { face: Colors.diffC, text: Guild.outline },
  B: { face: Colors.diffB, text: Guild.windowText },
  A: { face: Colors.diffA, text: Guild.windowText },
  S: { face: Colors.diffS, text: Guild.outline },
};

/** 依頼書など明るい面に置く、塗りつぶしの難易度マーク */
export function DifficultySeal({
  difficulty,
}: {
  difficulty: QuestDifficulty;
}) {
  const { face, text } = SEAL[difficulty];
  return (
    <View style={[styles.seal, { backgroundColor: face }]}>
      <Text style={[styles.label, { color: text }]}>{difficulty}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  seal: {
    alignSelf: 'flex-start',
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Guild.outline,
  },
  label: {
    fontFamily: Fonts.mono,
    fontSize: Fonts.pixel.md,
    lineHeight: 24,
  },
});
