import { useCallback, useEffect, useRef } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

// Alt menü ile ekranlar arasındaki küçük olay köprüsü (kaydırınca gizleme, aktif sekmeye tekrar dokunma).

type Listener<T> = (value: T) => void;
const createChannel = <T,>() => {
  const listeners = new Set<Listener<T>>();
  return {
    emit: (v: T) => listeners.forEach(l => l(v)),
    subscribe: (l: Listener<T>) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
  };
};

const scrollHiddenChannel = createChannel<boolean>();
let scrollHidden = false;

export const setTabBarScrollHidden = (hidden: boolean) => {
  if (hidden === scrollHidden) return;
  scrollHidden = hidden;
  scrollHiddenChannel.emit(hidden);
};
export const getTabBarScrollHidden = () => scrollHidden;
export const subscribeTabBarScrollHidden = scrollHiddenChannel.subscribe;

const reselectChannel = createChannel<string>();
/** Zaten açık olan sekmeye tekrar dokunulduğunda (ör. 'AdoptionStacks'). */
export const emitTabReselect = reselectChannel.emit;
export const useTabReselect = (routeName: string, handler: () => void) => {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(
    () =>
      reselectChannel.subscribe(name => {
        if (name === routeName) ref.current();
      }),
    [routeName],
  );
};

/**
 * Liste kaydırılırken alt menüyü gizler, kaydırma durunca geri getirir.
 * Dönen özellikleri FlatList/ScrollView'a yayın (spread).
 */
export const useHideTabBarOnScroll = () => {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const showSoon = useCallback((delay: number) => {
    clear();
    timer.current = setTimeout(() => setTabBarScrollHidden(false), delay);
  }, []);

  // Ekrandan çıkınca menü mutlaka geri gelsin.
  useEffect(
    () => () => {
      clear();
      setTabBarScrollHidden(false);
    },
    [],
  );

  return {
    onScrollBeginDrag: () => {
      clear();
      setTabBarScrollHidden(true);
    },
    onScrollEndDrag: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      // Hız yoksa momentum başlamaz; kısa gecikmeyle geri getir.
      if (Math.abs(e.nativeEvent.velocity?.y ?? 0) < 0.1) showSoon(250);
    },
    onMomentumScrollBegin: () => clear(),
    onMomentumScrollEnd: () => showSoon(200),
  };
};
