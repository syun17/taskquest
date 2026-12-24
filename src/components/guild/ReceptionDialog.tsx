import React from 'react';
import { Image, Modal, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fonts, Guild, Spacing } from '../../constants/theme';
import { PixelButton } from './PixelButton';
import { PixelFrame } from './PixelFrame';

interface Props {
  visible: boolean;
  message: string;
  confirmLabel: string;
  /** 省くと、確認のボタンだけを出す */
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** 受付との会話で確認をとるダイアログ（Alert.alertの置き換え） */
export function ReceptionDialog({
  visible,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View
        style={[styles.scrim, { paddingBottom: insets.bottom + Spacing.xl }]}
      >
        <Image
          source={require('../../assets/sprites/guide.png')}
          style={styles.guide}
        />
        <PixelFrame
          ring={Guild.talkRing}
          fill={Guild.talk}
          contentStyle={styles.talk}
        >
          <Text style={styles.name}>受付</Text>
          <Text style={styles.message}>{message}</Text>
        </PixelFrame>
        <View style={styles.actions}>
          {cancelLabel !== undefined && (
            <PixelButton
              label={cancelLabel}
              variant="indigo"
              onPress={onCancel}
              style={styles.cancel}
            />
          )}
          <PixelButton
            label={confirmLabel}
            onPress={onConfirm}
            style={styles.confirm}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.md,
    backgroundColor: Guild.scrim,
  },
  guide: { width: 90, height: 90, marginLeft: Spacing.lg },
  talk: { padding: Spacing.lg, gap: Spacing.sm },
  name: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    backgroundColor: Guild.talkRing,
    color: Guild.talk,
    fontFamily: Fonts.mono,
    fontSize: Fonts.pixel.sm,
    lineHeight: 24,
  },
  message: {
    color: Guild.talkText,
    fontFamily: Fonts.mono,
    fontSize: Fonts.pixel.md,
    lineHeight: 30,
  },
  actions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.lg },
  cancel: { flex: 2 },
  confirm: { flex: 3 },
});
