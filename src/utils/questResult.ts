import { Character, GuildRank, Quest } from '../types';
import { getExpToNext } from '../constants/gameData';
import { calculatePlayerStats } from './battleCalculator';

export const EXP_SEGMENTS = 20;

export interface StatChange {
  from: number;
  to: number;
}

export interface QuestResult {
  quest: Quest;
  durationMs: number | null;
  level: StatChange;
  exp: StatChange;
  expToNext: number;
  hp: StatChange;
  attack: StatChange;
  skillPointsGained: number;
  /** 昇格したときだけ新しいランクが入る */
  newRank: GuildRank | null;
}

/** 報酬を受け取る前後のキャラクターから、達成画面に出す内容を作る */
export function buildQuestResult(
  quest: Quest,
  before: Character,
  after: Character,
  equipment: { attack: number; defense: number },
  now: number,
): QuestResult {
  const statsOf = (c: Character) =>
    calculatePlayerStats(
      c.level,
      equipment.attack,
      equipment.defense,
      c.jobId,
      c.incarnationBonus,
    );
  const statsBefore = statsOf(before);
  const statsAfter = statsOf(after);

  return {
    quest,
    durationMs: quest.acceptedAt ? now - quest.acceptedAt : null,
    level: { from: before.level, to: after.level },
    exp: { from: before.exp, to: after.exp },
    expToNext: after.expToNext,
    hp: { from: statsBefore.maxHp, to: statsAfter.maxHp },
    attack: { from: statsBefore.attack, to: statsAfter.attack },
    skillPointsGained: after.skillPoints - before.skillPoints,
    newRank: after.guildRank !== before.guildRank ? after.guildRank : null,
  };
}

export interface ExpFrame {
  level: number;
  filled: number;
}

function filledSegments(exp: number, level: number): number {
  if (exp <= 0) return 0;
  // 少しでも経験値があれば1目盛りは見せる
  const filled = Math.floor((exp / getExpToNext(level)) * EXP_SEGMENTS);
  return Math.min(EXP_SEGMENTS, Math.max(1, filled));
}

/** 経験値バーを1目盛りずつ進めるコマ。レベルが上がるたびに満タン→0に戻る */
export function buildExpFrames(result: QuestResult): ExpFrame[] {
  const frames: ExpFrame[] = [];
  for (let level = result.level.from; level <= result.level.to; level++) {
    const start =
      level === result.level.from ? filledSegments(result.exp.from, level) : 0;
    const end =
      level === result.level.to
        ? filledSegments(result.exp.to, level)
        : EXP_SEGMENTS;
    for (let filled = start; filled <= end; filled++) {
      frames.push({ level, filled });
    }
  }
  return frames;
}
