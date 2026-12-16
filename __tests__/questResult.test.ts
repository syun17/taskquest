import {
  buildExpFrames,
  buildQuestResult,
  EXP_SEGMENTS,
} from '../src/utils/questResult';
import { formatDuration } from '../src/utils/time';
import { useCharacterStore } from '../src/store/useCharacterStore';
import { Character, Quest } from '../src/types';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async () => null),
    setItem: jest.fn(async () => {}),
  },
}));

const HOUR = 3600000;
const equipment = { attack: 18, defense: 5 };

function quest(exp: number): Quest {
  return {
    id: 'q',
    title: '部屋の片付け',
    description: '',
    difficulty: 'D',
    reward: { exp, gold: 80 },
    status: 'active',
    createdAt: 0,
    acceptedAt: HOUR,
  };
}

function report(start: Partial<Character>, exp: number) {
  const base = useCharacterStore.getInitialState().character;
  const before: Character = { ...base, jobId: 'warrior', ...start };
  useCharacterStore.setState({ character: before });
  useCharacterStore.getState().gainExp(exp);
  const after = useCharacterStore.getState().character;
  return buildQuestResult(quest(exp), before, after, equipment, HOUR * 6);
}

test('レベルアップ時の変化をまとめる', () => {
  const r = report(
    { level: 8, exp: 1720, expToNext: 1800, guildRank: 'D', skillPoints: 0 },
    120,
  );
  expect(r.level).toEqual({ from: 8, to: 9 });
  expect(r.exp.to).toBe(40);
  expect(r.hp).toEqual({ from: 266, to: 280 });
  expect(r.attack).toEqual({ from: 61, to: 65 });
  expect(r.skillPointsGained).toBe(1);
  expect(r.newRank).toBeNull();
  expect(r.durationMs).toBe(HOUR * 5);
  const frames = buildExpFrames(r);
  expect(frames[0]).toEqual({ level: 8, filled: 19 });
  expect(frames[frames.length - 1]).toEqual({ level: 9, filled: 1 });
});

test('レベルが上がらなければ据え置き', () => {
  const r = report(
    { level: 8, exp: 100, expToNext: 1800, guildRank: 'D' },
    120,
  );
  expect(r.level).toEqual({ from: 8, to: 8 });
  expect(r.skillPointsGained).toBe(0);
  const frames = buildExpFrames(r);
  expect(frames[0]).toEqual({ level: 8, filled: 1 });
  expect(frames[frames.length - 1]).toEqual({ level: 8, filled: 2 });
});

test('一度に複数レベル上がっても、バーは毎レベル満タンを通り昇格も拾う', () => {
  const r = report({ level: 1, exp: 0, expToNext: 100, guildRank: 'F' }, 2500);
  expect(r.level).toEqual({ from: 1, to: 6 });
  expect(r.newRank).toBe('E');
  const frames = buildExpFrames(r);
  const full = frames.filter(f => f.filled === EXP_SEGMENTS).map(f => f.level);
  expect(full).toEqual([1, 2, 3, 4, 5]);
  expect(frames[frames.length - 1].level).toBe(6);
});

test('所要時間の表記', () => {
  expect(formatDuration(59000)).toBe('0分');
  expect(formatDuration(HOUR * 5)).toBe('5時間');
  expect(formatDuration(HOUR * 49)).toBe('2日');
});
