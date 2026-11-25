import { createContext } from 'react';
import type { View } from 'react-native';

type ViewRef = React.RefObject<View | null>;

/** Kaydırma alanına kaydedilen bir hata: hata görünümü ve (varsa) içinde bulunduğu bölüm (kart/alan). */
export type RegisteredError = { node: ViewRef; section: ViewRef | null };

/** Ekrandaki hata görünümlerini (ErrorAnchor) kaydıran alana bildirir. Dönen fonksiyon kaydı siler. */
export type ScrollErrorRegistry = {
  register: (entry: RegisteredError) => () => void;
};

export const ScrollErrorContext = createContext<ScrollErrorRegistry | null>(null);

/** Hatanın bulunduğu bölümün (en dıştaki ScrollSection) ref'i. */
export const ScrollSectionContext = createContext<ViewRef | null>(null);
