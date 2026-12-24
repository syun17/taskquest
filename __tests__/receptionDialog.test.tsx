import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { useReceptionDialog } from '../src/components/guild/useReceptionDialog';
import { ReceptionDialog } from '../src/components/guild/ReceptionDialog';
import { PixelButton } from '../src/components/guild/PixelButton';
import { GuildButton } from '../src/components/common/GuildButton';
import { QuestBoardScreen } from '../src/screens/QuestBoardScreen';
import { useQuestStore } from '../src/store/useQuestStore';
import { Quest } from '../src/types';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async () => null),
    setItem: jest.fn(async () => {}),
  },
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const { act } = ReactTestRenderer;

function render(element: React.ReactElement) {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    tree = ReactTestRenderer.create(element);
  });
  const dialog = () => tree.root.findByType(ReceptionDialog).props;
  const press = (type: React.ElementType, label: string) =>
    act(() => {
      tree.root.findAllByType(type).find(b => b.props.label === label)!.props.onPress();
    });
  return { tree, dialog, press };
}

let tell: ReturnType<typeof useReceptionDialog>['tell'];
function Host() {
  const reception = useReceptionDialog();
  tell = reception.tell;
  return reception.dialog;
}

test('お知らせは確認のボタンだけを出し、押すと閉じる', () => {
  const { tree, dialog, press } = render(<Host />);
  expect(dialog().visible).toBe(false);
  act(() => tell({ message: 'お知らせ' }));
  expect(dialog()).toMatchObject({ visible: true, message: 'お知らせ' });
  expect(tree.root.findAllByType(PixelButton)).toHaveLength(1);
  press(PixelButton, 'わかった');
  expect(dialog().visible).toBe(false);
});

test('やめると何も起きず、確認すると続けて次の会話を出せる', () => {
  const { dialog, press } = render(<Host />);
  const onConfirm = jest.fn(() => tell({ message: '終わったよ' }));
  const ask = () => act(() => tell({ message: 'する？', confirmLabel: 'する', cancelLabel: 'やめる', onConfirm }));
  ask();
  press(PixelButton, 'やめる');
  expect(onConfirm).not.toHaveBeenCalled();
  expect(dialog().visible).toBe(false);
  ask();
  press(PixelButton, 'する');
  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(dialog()).toMatchObject({ visible: true, message: '終わったよ' });
});

test('掲示板の受注と削除は、受付に確認してから行う', () => {
  const quest: Quest = {
    id: 'q', title: '部屋の片付け', description: '', difficulty: 'D',
    reward: { exp: 100, gold: 80 }, status: 'available', createdAt: 0,
  };
  useQuestStore.setState({ quests: [quest, { ...quest, id: 'r', createdAt: 1 }] });
  const { press } = render(<QuestBoardScreen />);
  const statuses = () => useQuestStore.getState().quests.map(q => `${q.id}:${q.status}`);

  press(GuildButton, '受注');
  expect(statuses()).toEqual(['q:available', 'r:available']);
  press(PixelButton, '受注する');
  expect(statuses()).toEqual(['q:available', 'r:active']);
  press(GuildButton, '削除');
  press(PixelButton, 'やめる');
  expect(statuses()).toEqual(['q:available', 'r:active']);
  press(GuildButton, '削除');
  press(PixelButton, '削除する');
  expect(statuses()).toEqual(['r:active']);
});

test('クエスト名がないまま発注すると、発注の画面の上で知らせる', () => {
  const { dialog, press } = render(<QuestBoardScreen />);
  press(GuildButton, '＋ クエスト発注');
  press(GuildButton, '発注する');
  expect(dialog()).toMatchObject({ visible: true, message: 'クエスト名も書いてね。' });
});
