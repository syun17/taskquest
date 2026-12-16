import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GUILD_RANK_NAMES } from '../../constants/gameData';
import { Fonts, Guild, Spacing } from '../../constants/theme';
import {
  buildExpFrames,
  EXP_SEGMENTS,
  QuestResult,
  StatChange,
} from '../../utils/questResult';
import { formatDuration } from '../../utils/time';
import { DifficultySeal } from './DifficultySeal';
import { PixelButton } from './PixelButton';
import { PixelFrame } from './PixelFrame';

const STAMP_DELAY = 250;
const EXP_DELAY = 750;
const EXP_MAX_DURATION = 1400;

interface Props {
  result: QuestResult;
  onGoHome: () => void;
  onOpenSkills: () => void;
  onClose: () => void;
}

export function QuestResultModal(props: Props) {
  return (
    <Modal
      visible
      statusBarTranslucent
      animationType="fade"
      onRequestClose={props.onClose}
    >
      <QuestResultView {...props} />
    </Modal>
  );
}

export function QuestResultView({
  result,
  onGoHome,
  onOpenSkills,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const raysSize = Math.ceil(Math.hypot(width, height));

  const frames = useMemo(() => buildExpFrames(result), [result]);
  const [frameIndex, setFrameIndex] = useState(0);
  const finished = frameIndex >= frames.length - 1;
  const frame = frames[Math.min(frameIndex, frames.length - 1)];

  const rays = useRef(new Animated.Value(0)).current;
  const stamp = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let cancelled = false;
    let interval: ReturnType<typeof setInterval> | undefined;
    let delay: ReturnType<typeof setTimeout> | undefined;
    const running: Animated.CompositeAnimation[] = [];

    const showFinalState = () => {
      stamp.setValue(1);
      setFrameIndex(frames.length - 1);
    };

    const play = () => {
      running.push(
        Animated.loop(
          Animated.timing(rays, {
            toValue: 1,
            duration: 48000,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ),
        Animated.timing(stamp, {
          toValue: 1,
          delay: STAMP_DELAY,
          duration: 260,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.timing(hop, {
            toValue: 1,
            duration: 900,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ),
      );
      running.forEach(a => a.start());

      const step = Math.min(45, EXP_MAX_DURATION / frames.length);
      delay = setTimeout(() => {
        const startedAt = Date.now();
        interval = setInterval(() => {
          const next = Math.min(
            frames.length - 1,
            Math.floor((Date.now() - startedAt) / step),
          );
          setFrameIndex(next);
          if (next >= frames.length - 1) clearInterval(interval);
        }, 33);
      }, EXP_DELAY);
    };

    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then(reduceMotion => {
        if (cancelled) return;
        if (reduceMotion) showFinalState();
        else play();
      });

    return () => {
      cancelled = true;
      clearTimeout(delay);
      clearInterval(interval);
      running.forEach(a => a.stop());
    };
  }, [frames, hop, rays, stamp]);

  const { quest, level, newRank, skillPointsGained } = result;
  const leveledUp = level.to > level.from;

  return (
    <View style={styles.screen}>
      <Animated.Image
        source={require('../../assets/sprites/rays.png')}
        style={[
          styles.rays,
          {
            width: raysSize,
            height: raysSize,
            left: (width - raysSize) / 2,
            top: height * 0.3 - raysSize / 2,
            transform: [
              {
                // 縞は24度周期なので、その倍数だけ回せば継ぎ目が出ない
                rotate: rays.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              },
            ],
          },
        ]}
      />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + Spacing.xl,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
      >
        <Text style={styles.title} accessibilityRole="header">
          クエスト達成！
        </Text>

        <View style={styles.hero}>
          <View style={styles.paper}>
            <DifficultySeal difficulty={quest.difficulty} />
            <Text style={styles.questTitle} numberOfLines={3}>
              {quest.title}
            </Text>
            {result.durationMs !== null && (
              <Text style={styles.duration}>
                かかった時間 {formatDuration(result.durationMs)}
              </Text>
            )}
            <Animated.View
              style={[
                styles.stamp,
                {
                  opacity: stamp.interpolate({
                    inputRange: [0, 0.3, 1],
                    outputRange: [0, 1, 1],
                  }),
                  transform: [
                    {
                      scale: stamp.interpolate({
                        inputRange: [0, 1],
                        outputRange: [2.6, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={styles.stampText}>達成</Text>
            </Animated.View>
          </View>
          <View style={styles.heroStand}>
            <Animated.View
              style={{
                transform: [
                  {
                    // ドット絵らしく、なめらかにせず2コマで跳ねる
                    translateY: hop.interpolate({
                      inputRange: [0, 0.5, 0.501, 1],
                      outputRange: [0, 0, -6, -6],
                    }),
                  },
                ],
              }}
            >
              <Image
                source={require('../../assets/sprites/hero.png')}
                style={styles.heroImage}
              />
            </Animated.View>
            <View style={styles.heroShadow} />
          </View>
        </View>

        <PixelFrame ring={Guild.gold} contentStyle={styles.rewardPanel}>
          <View style={styles.rewardRow}>
            <View style={styles.rewardBox}>
              <Text style={styles.small}>経験値</Text>
              <Text style={styles.rewardValue}>+{quest.reward.exp}</Text>
            </View>
            <View style={styles.rewardBox}>
              <Text style={styles.small}>ゴールド</Text>
              <View style={styles.goldRow}>
                <Image
                  source={require('../../assets/sprites/coin.png')}
                  style={styles.coin}
                />
                <Text style={styles.rewardValue}>+{quest.reward.gold}</Text>
              </View>
            </View>
          </View>

          <View style={styles.levelRow}>
            <Text style={styles.levelLabel}>
              {leveledUp && finished
                ? 'レベルアップ！'
                : leveledUp
                ? '経験値をかくとく'
                : `つぎまで ${result.expToNext - result.exp.to}`}
            </Text>
            <Text style={styles.levelFrom}>
              {leveledUp ? `Lv.${level.from} → ` : 'Lv.'}
              <Text style={styles.levelTo}>{frame.level}</Text>
            </Text>
          </View>

          <View style={styles.expTrack}>
            {Array.from({ length: EXP_SEGMENTS }, (_, i) => (
              <View
                key={i}
                style={[
                  styles.expSegment,
                  i < frame.filled && styles.expSegmentFilled,
                ]}
              />
            ))}
          </View>

          {leveledUp && (
            <View style={[styles.statRow, !finished && styles.hidden]}>
              <StatUp label="HP" change={result.hp} />
              <StatUp label="攻撃" change={result.attack} />
              {skillPointsGained > 0 && (
                <Text style={styles.small}>
                  SP <Text style={styles.statUp}>+{skillPointsGained}</Text>
                </Text>
              )}
            </View>
          )}
          {newRank && (
            <Text style={[styles.rankUp, !finished && styles.hidden]}>
              {newRank}ランクに昇格！ {GUILD_RANK_NAMES[newRank]}
            </Text>
          )}
        </PixelFrame>

        <View style={styles.actions}>
          <PixelButton label="ホールへもどる" onPress={onGoHome} />
          {skillPointsGained > 0 ? (
            <PixelButton
              label="スキルをおぼえる"
              variant="indigo"
              onPress={onOpenSkills}
            />
          ) : (
            <PixelButton
              label="ほかのクエストを見る"
              variant="indigo"
              onPress={onClose}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function StatUp({ label, change }: { label: string; change: StatChange }) {
  return (
    <Text style={styles.small}>
      {label} {change.from}→<Text style={styles.statUp}>{change.to}</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Guild.backdrop, overflow: 'hidden' },
  rays: { position: 'absolute' },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    gap: Spacing.xl,
  },
  title: {
    fontFamily: Fonts.mono,
    fontSize: Fonts.pixel.xl,
    lineHeight: 50,
    textAlign: 'center',
    color: Guild.gold,
    textShadowColor: Guild.outline,
    textShadowOffset: { width: 0, height: 6 },
    textShadowRadius: 1,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.lg,
    paddingHorizontal: Spacing.sm,
  },
  paper: {
    flex: 1,
    maxWidth: 220,
    minHeight: 216,
    padding: Spacing.lg,
    backgroundColor: Guild.paper,
    borderBottomWidth: 3,
    borderBottomColor: Guild.paperEdge,
  },
  questTitle: {
    marginTop: Spacing.md,
    fontFamily: Fonts.mono,
    fontSize: Fonts.pixel.md,
    lineHeight: 25,
    color: Guild.paperText,
  },
  duration: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.sm,
    fontFamily: Fonts.mono,
    fontSize: Fonts.pixel.sm,
    lineHeight: 20,
    color: Guild.paperDim,
  },
  stamp: {
    alignSelf: 'flex-end',
    marginTop: 'auto',
    width: 78,
    height: 78,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 6,
    borderColor: Guild.stamp,
  },
  stampText: {
    fontFamily: Fonts.mono,
    fontSize: Fonts.pixel.lg,
    lineHeight: 36,
    color: Guild.stamp,
  },
  heroStand: { alignItems: 'center' },
  heroImage: { width: 120, height: 138 },
  heroShadow: {
    width: 120,
    height: 12,
    marginTop: -6,
    backgroundColor: Guild.outline,
    zIndex: -1,
  },
  rewardPanel: { padding: Spacing.lg, gap: Spacing.lg },
  rewardRow: { flexDirection: 'row', gap: Spacing.md },
  rewardBox: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Guild.windowInner,
  },
  small: {
    fontFamily: Fonts.mono,
    fontSize: Fonts.pixel.sm,
    lineHeight: 20,
    color: Guild.windowDim,
  },
  goldRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  coin: { width: 20, height: 20 },
  rewardValue: {
    fontFamily: Fonts.mono,
    fontSize: Fonts.pixel.lg,
    lineHeight: 36,
    color: Guild.goldLight,
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  levelLabel: {
    fontFamily: Fonts.mono,
    fontSize: Fonts.pixel.md,
    lineHeight: 30,
    color: Guild.gold,
  },
  levelFrom: {
    fontFamily: Fonts.mono,
    fontSize: Fonts.pixel.md,
    lineHeight: 36,
    color: Guild.windowDim,
  },
  levelTo: { fontSize: Fonts.pixel.lg, color: Guild.windowText },
  expTrack: {
    flexDirection: 'row',
    gap: 2,
    padding: 3,
    backgroundColor: Guild.outline,
  },
  expSegment: { flex: 1, height: 9, backgroundColor: Guild.barEmpty },
  expSegmentFilled: { backgroundColor: Guild.gold },
  statRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: Spacing.md,
  },
  statUp: { color: Guild.statUp },
  rankUp: {
    fontFamily: Fonts.mono,
    fontSize: Fonts.pixel.sm,
    lineHeight: 20,
    textAlign: 'center',
    color: Guild.goldLight,
  },
  hidden: { opacity: 0 },
  actions: { gap: Spacing.md },
});
