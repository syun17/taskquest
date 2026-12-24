import React, { useCallback, useState } from 'react';
import { ReceptionDialog } from './ReceptionDialog';

interface Talk {
  message: string;
  confirmLabel?: string;
  /** 省くと、確認のボタンだけのお知らせになる */
  cancelLabel?: string;
  onConfirm?: () => void;
}

/**
 * 受付との会話で、確認とお知らせを出す（Alert.alert の代わり）。
 * 返した dialog を画面に置く。Modal の上に出すときは、その Modal の中に置く。
 */
export function useReceptionDialog() {
  // 閉じるアニメーションの間も文章が消えないよう、内容は残して visible だけ変える
  const [talk, setTalk] = useState<Talk>({ message: '' });
  const [visible, setVisible] = useState(false);

  const tell = useCallback((next: Talk) => {
    setTalk(next);
    setVisible(true);
  }, []);

  const close = () => setVisible(false);
  const confirm = () => {
    close();
    // この中で tell を呼ぶと、そのまま次の会話に続く
    talk.onConfirm?.();
  };

  const dialog = (
    <ReceptionDialog
      visible={visible}
      message={talk.message}
      confirmLabel={talk.confirmLabel ?? 'わかった'}
      cancelLabel={talk.cancelLabel}
      onConfirm={confirm}
      onCancel={close}
    />
  );

  return { tell, dialog };
}
