import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import {
  NavigationProp,
  ParamListBase,
  useNavigation,
} from '@react-navigation/native';
import { useQuestStore } from '../store/useQuestStore';
import { useCharacterStore } from '../store/useCharacterStore';
import { useInventoryStore } from '../store/useInventoryStore';
import { DifficultyBadge } from '../components/common/DifficultyBadge';
import { GuildButton } from '../components/common/GuildButton';
import { PixelBorder } from '../components/common/PixelBorder';
import { QuestResultModal } from '../components/guild/QuestResultModal';
import { ReceptionDialog } from '../components/guild/ReceptionDialog';
import { Colors, Fonts, Spacing } from '../constants/theme';
import { Quest } from '../types';
import { buildQuestResult, QuestResult } from '../utils/questResult';
import { formatDuration } from '../utils/time';

type Pending = { kind: 'report' | 'abandon'; quest: Quest };

export function ActiveQuestsScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const quests = useQuestStore(s => s.quests);
  const activeQuests = quests.filter(q => q.status === 'active');
  const completeQuest = useQuestStore(s => s.completeQuest);
  const abandonQuest = useQuestStore(s => s.abandonQuest);
  const gainExp = useCharacterStore(s => s.gainExp);
  const gainGold = useCharacterStore(s => s.gainGold);
  const incrementCompletedQuests = useCharacterStore(s => s.incrementCompletedQuests);

  const [pending, setPending] = useState<Pending | null>(null);
  const [result, setResult] = useState<QuestResult | null>(null);

  const reportQuest = (quest: Quest) => {
    const before = useCharacterStore.getState().character;
    const reward = completeQuest(quest.id);
    if (!reward) return;
    gainExp(reward.exp);
    gainGold(reward.gold);
    incrementCompletedQuests();

    const { getTotalAttack, getTotalDefense } = useInventoryStore.getState();
    setResult(
      buildQuestResult(
        quest,
        before,
        useCharacterStore.getState().character,
        { attack: getTotalAttack(), defense: getTotalDefense() },
        Date.now(),
      ),
    );
  };

  const handleConfirm = () => {
    if (!pending) return;
    setPending(null);
    if (pending.kind === 'report') reportQuest(pending.quest);
    else abandonQuest(pending.quest.id);
  };

  const closeResultAndGo = (screen: string, params?: object) => {
    setResult(null);
    navigation.navigate(screen, params);
  };

  const now = Date.now();

  return (
    <View style={styles.screen}>
      <Text style={styles.header}>【 進行中クエスト 】</Text>

      {activeQuests.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>進行中のクエストはない</Text>
          <Text style={styles.emptySubText}>掲示板からクエストを受注しよう</Text>
        </View>
      ) : (
        <FlatList
          data={activeQuests}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <PixelBorder style={styles.questCard}>
              <View style={styles.questHeader}>
                <DifficultyBadge difficulty={item.difficulty} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.questTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.elapsed}>
                    {item.acceptedAt ? `${formatDuration(now - item.acceptedAt)}経過` : ''}
                  </Text>
                </View>
              </View>
              {item.description ? (
                <Text style={styles.questDesc} numberOfLines={2}>{item.description}</Text>
              ) : null}
              <View style={styles.questFooter}>
                <View style={styles.rewards}>
                  <Text style={styles.rewardText}>EXP +{item.reward.exp}</Text>
                  <Text style={[styles.rewardText, { color: Colors.gold }]}>
                    Gold +{item.reward.gold}
                  </Text>
                </View>
                <View style={styles.actions}>
                  <GuildButton
                    label="放棄"
                    variant="ghost"
                    onPress={() => setPending({ kind: 'abandon', quest: item })}
                    style={styles.smallBtn}
                  />
                  <GuildButton
                    label="報告！"
                    variant="primary"
                    onPress={() => setPending({ kind: 'report', quest: item })}
                    style={styles.smallBtn}
                  />
                </View>
              </View>
            </PixelBorder>
          )}
        />
      )}

      <ReceptionDialog
        visible={pending !== null}
        message={
          pending?.kind === 'abandon'
            ? `「${pending.quest.title}」をあきらめる？\n依頼書は掲示板に戻しておくね。`
            : `おかえり！「${pending?.quest.title ?? ''}」\n達成できたんだね？`
        }
        confirmLabel={pending?.kind === 'abandon' ? '放棄する' : '報告する！'}
        cancelLabel={pending?.kind === 'abandon' ? 'やめる' : 'まだ'}
        onConfirm={handleConfirm}
        onCancel={() => setPending(null)}
      />
      {result && (
        <QuestResultModal
          result={result}
          onGoHome={() => closeResultAndGo('Home')}
          onOpenSkills={() =>
            closeResultAndGo('Character', { openSkillTree: true })
          }
          onClose={() => setResult(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  header: {
    fontFamily: Fonts.monoBold,
    fontSize: Fonts.size.xl,
    color: Colors.text,
    textAlign: 'center',
    letterSpacing: 2,
    padding: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  list: { padding: Spacing.lg, gap: Spacing.sm, paddingTop: 0 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  emptyText: {
    fontFamily: Fonts.mono,
    fontSize: Fonts.size.lg,
    color: Colors.textDim,
  },
  emptySubText: {
    fontFamily: Fonts.mono,
    fontSize: Fonts.size.sm,
    color: Colors.textDim,
  },
  questCard: { gap: Spacing.sm },
  questHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  questTitle: {
    fontFamily: Fonts.monoBold,
    fontSize: Fonts.size.md,
    color: Colors.text,
  },
  elapsed: {
    fontFamily: Fonts.mono,
    fontSize: Fonts.size.xs,
    color: Colors.textDim,
  },
  questDesc: {
    fontFamily: Fonts.mono,
    fontSize: Fonts.size.sm,
    color: Colors.textDim,
    lineHeight: 18,
  },
  questFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  rewards: { gap: 2 },
  rewardText: {
    fontFamily: Fonts.mono,
    fontSize: Fonts.size.xs,
    color: Colors.textDim,
  },
  actions: { flexDirection: 'row', gap: Spacing.sm, marginLeft: 'auto' },
  smallBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs },
});
