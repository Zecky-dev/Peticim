import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const KEY = 'stored_notifications';
const SEEN_KEY = 'notifications_last_seen';

// Kutuda değişiklik olunca (yeni bildirim, silme, okundu) rozet kendini yeniler.
const listeners = new Set<() => void>();
const notifyChanged = () => listeners.forEach(l => l());
const MAX_ITEMS = 50;

export type StoredNotification = {
  id: string;
  title: string;
  body: string;
  /** 'listing_approved' | 'listing_rejected' | diğer */
  type?: string;
  createdAt: number;
};

export const getStoredNotifications = async (): Promise<StoredNotification[]> => {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

/** Gelen push bildirimini bildirim kutusuna ekler (en yeni üstte). */
/** Push verisi (FCM `data`): değerler metin ya da nesne olabilir. */
export type PushData = { [key: string]: string | object };

export type PushMessage = {
  messageId?: string;
  notification?: { title?: string; body?: string };
  data?: PushData;
};

const asText = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;

export const addStoredNotification = async (message: PushMessage) => {
  const title = message.notification?.title;
  const body = message.notification?.body;
  if (!title && !body) return;
  try {
    const current = await getStoredNotifications();
    const id = message.messageId ?? `${Date.now()}`;
    if (current.some(n => n.id === id)) return;
    const next: StoredNotification[] = [
      {
        id,
        title: title ?? '',
        body: body ?? '',
        type:
          asText(message.data?.actionType) ||
          asText(message.data?.type) ||
          asText(message.data?.action),
        createdAt: Date.now(),
      },
      ...current,
    ].slice(0, MAX_ITEMS);
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
    notifyChanged();
  } catch {
    // Bildirim kutusu kaydı başarısız olsa da bildirim akışı bozulmasın.
  }
};

export const removeStoredNotification = async (id: string) => {
  const current = await getStoredNotifications();
  await AsyncStorage.setItem(KEY, JSON.stringify(current.filter(n => n.id !== id)));
  notifyChanged();
};

/** Bildirim ekranı açıldı: o ana kadarki bildirimler okunmuş sayılır. */
export const markNotificationsSeen = async () => {
  await AsyncStorage.setItem(SEEN_KEY, String(Date.now()));
  notifyChanged();
};

/** Son bildirim ekranı ziyaretinden sonra gelen bildirim sayısı. */
export const getUnreadCount = async (): Promise<number> => {
  const [items, seenRaw] = await Promise.all([
    getStoredNotifications(),
    AsyncStorage.getItem(SEEN_KEY),
  ]);
  const seen = Number(seenRaw) || 0;
  return items.filter(n => n.createdAt > seen).length;
};

export const useUnreadNotificationCount = () => {
  const [count, setCount] = useState(0);
  const refresh = useCallback(() => {
    getUnreadCount().then(setCount);
  }, []);
  useEffect(() => {
    refresh();
    listeners.add(refresh);
    return () => {
      listeners.delete(refresh);
    };
  }, [refresh]);
  return count;
};
