import { useLayoutEffect, useState } from 'react';

export type Skin = 'comic' | 'glass';
export const SKIN_STORAGE_KEY = 'lidabenshi-skin';

function loadSkin(): Skin {
  try {
    return window.sessionStorage.getItem(SKIN_STORAGE_KEY) === 'comic'
      ? 'comic'
      : 'glass';
  } catch {
    return 'glass';
  }
}

export function useSkin() {
  const [skin, setSkin] = useState<Skin>(loadSkin);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('comic-theme', skin === 'comic');
    document.documentElement.dataset.skin = skin;
    try {
      window.sessionStorage.setItem(SKIN_STORAGE_KEY, skin);
    } catch {
      /* 存储不可用时仍可在当前页面切换。 */
    }
  }, [skin]);
  return { skin, setSkin };
}
