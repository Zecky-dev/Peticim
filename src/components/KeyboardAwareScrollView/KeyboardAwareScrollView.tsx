import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import {
  Keyboard,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  ScrollViewProps,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useKeyboardHeight } from '@hooks/useKeyboardHeight';
import { RegisteredError, ScrollErrorContext, ScrollErrorRegistry } from './scrollErrorContext';

/** Odaktaki alan ile klavye arasında bırakılacak boşluk. */
const MARGIN = 24;
/** Bölümü olmayan bir hataya kaydırırken, hatanın üstündeki alanın (giriş kutusu/etiket) de görünmesi için bırakılan pay. */
const ERROR_TOP_OFFSET = 120;
/** Bölümün başına kaydırırken bölümün üstünde bırakılan boşluk. */
const SECTION_TOP_PADDING = 12;
/** Hata mesajı ekranın kenarlarına bu kadar yaklaşmışsa "görünür" sayılmaz. */
const VISIBLE_PADDING = 16;
/** "Devam Et"e basılınca hataların ekrana basılması için beklenen süre. */
const ERROR_RENDER_DELAY = 120;

/** `ref` ile erişilen ScrollView'a eklenen yöntem. */
export type KeyboardAwareScrollViewHandle = ScrollView & {
  /** Ekrandaki ilk (en üstteki) hataya, görünür değilse kaydırır. Hata yoksa bir şey yapmaz. */
  scrollToFirstError: () => void;
};

/**
 * - Klavye açıldığında odaktaki giriş alanını klavyenin hemen üstüne, tamamı görünecek şekilde kaydırır.
 *   Platformun kendi kaydırması yalnızca imleç satırını görünür yapar; çok satırlı bir alanın büyük kısmı klavyenin
 *   altında kalabilir. Klavye yerleştikten sonra alanın gerçek konumu ölçülür ve gerekiyorsa yalnızca o kadar kaydırılır.
 *   Klavye açılınca içerik alanının klavyenin altında kalmaması için ekranı `KeyboardAvoidingScreen` ile sarın.
 * - İçindeki `ErrorAnchor`'lar kaydedilir; form gönderilirken `ref.scrollToFirstError()` ilk hataya kaydırır.
 */
const KeyboardAwareScrollView = forwardRef<KeyboardAwareScrollViewHandle, ScrollViewProps>(
  ({ onScroll, onLayout, contentContainerStyle, ...props }, ref) => {
    const keyboardHeight = useKeyboardHeight();
    const inner = useRef<ScrollView>(null);
    const scrollY = useRef(0);
    const viewportHeight = useRef(0);
    const anchors = useRef(new Set<RegisteredError>());

    const registry = useMemo<ScrollErrorRegistry>(
      () => ({
        register: entry => {
          anchors.current.add(entry);
          return () => {
            anchors.current.delete(entry);
          };
        },
      }),
      [],
    );

    const scrollToFirstError = useCallback(() => {
      setTimeout(async () => {
        const scroll = inner.current as unknown as {
          getInnerViewRef?: () => unknown;
          scrollTo: ScrollView['scrollTo'];
        } | null;
        const content = scroll?.getInnerViewRef?.() as React.ComponentProps<typeof View> | undefined;
        if (!scroll || !content) return;

        const measure = (view: View | null) =>
          new Promise<{ y: number; height: number } | null>(resolve => {
            if (!view) return resolve(null);
            view.measureLayout(
              content as never,
              (_x, y, _w, height) => resolve({ y, height }),
              () => resolve(null),
            );
          });

        // Her hatanın (ve bölümünün) kaydırma alanı içindeki konumunu ölç.
        const found = await Promise.all(
          [...anchors.current].map(async ({ node, section }) => {
            const [error, box] = await Promise.all([
              measure(node.current),
              section ? measure(section.current) : Promise.resolve(null),
            ]);
            return error ? { error, box } : null;
          }),
        );
        // En üstteki hata: bölümü varsa bölümün başı, yoksa hatanın biraz üstü hedeftir.
        const targets = found
          .filter((f): f is NonNullable<typeof f> => !!f)
          .map(({ error, box }) => ({
            errorTop: error.y,
            errorBottom: error.y + error.height,
            top: box ? box.y : error.y - ERROR_TOP_OFFSET,
            hasSection: !!box,
          }))
          .sort((a, b) => a.top - b.top);
        const first = targets[0];
        if (!first) return;

        const viewTop = scrollY.current;
        const viewBottom = viewTop + viewportHeight.current;
        const visible =
          first.top >= viewTop && first.errorBottom + VISIBLE_PADDING <= viewBottom;
        if (visible) return;

        let target = first.hasSection ? first.top - SECTION_TOP_PADDING : first.top;
        // Bölüm ekrandan uzunsa, bölümün başına kaydırınca hata ekranın altında kalabilir: o zaman hataya göre kaydır.
        if (first.errorBottom + VISIBLE_PADDING - target > viewportHeight.current) {
          target = first.errorTop - ERROR_TOP_OFFSET;
        }
        scroll.scrollTo({ y: Math.max(0, target), animated: true });
      }, ERROR_RENDER_DELAY);
    }, []);

    useImperativeHandle(
      ref,
      () => {
        const node = inner.current as KeyboardAwareScrollViewHandle;
        node.scrollToFirstError = scrollToFirstError;
        return node;
      },
      [scrollToFirstError],
    );

    useEffect(() => {
      const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
      let timer: ReturnType<typeof setTimeout> | undefined;
      const sub = Keyboard.addListener(showEvent, event => {
        const keyboardTop = event.endCoordinates.screenY;
        if (timer) clearTimeout(timer);
        // Klavye animasyonu ve düzen güncellemesi bittikten sonra ölç.
        timer = setTimeout(
          () => {
            const input = TextInput.State.currentlyFocusedInput?.();
            input?.measureInWindow((_x, y, _w, height) => {
              const hidden = y + height + MARGIN - keyboardTop;
              if (hidden > 0) {
                inner.current?.scrollTo({ y: scrollY.current + hidden, animated: true });
              }
            });
          },
          Platform.OS === 'ios' ? 320 : 150,
        );
      });
      return () => {
        sub.remove();
        if (timer) clearTimeout(timer);
      };
    }, []);

    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollY.current = event.nativeEvent.contentOffset.y;
      onScroll?.(event);
    };

    const handleLayout = (event: LayoutChangeEvent) => {
      viewportHeight.current = event.nativeEvent.layout.height;
      onLayout?.(event);
    };

    // Android 15+ pencereyi klavyeyle küçültmez: klavye içeriğin üstüne biner. Alttaki sabit düğme çubuğu da (ör. "Devam Et")
    // klavyenin altında, sayfanın dibinde kalır. İçeriğin son alanı klavyenin üstüne kaydırılabilsin diye altına klavye
    // kadar boşluk eklenir. iOS'ta bunu `automaticallyAdjustKeyboardInsets` yapar.
    const containerStyle =
      Platform.OS === 'android' && keyboardHeight > 0
        ? [
            contentContainerStyle,
            { paddingBottom: (StyleSheet.flatten(contentContainerStyle)?.paddingBottom as number | undefined ?? 0) + keyboardHeight },
          ]
        : contentContainerStyle;

    return (
      <ScrollErrorContext.Provider value={registry}>
        <ScrollView
          ref={inner}
          scrollEventThrottle={16}
          {...props}
          contentContainerStyle={containerStyle}
          onScroll={handleScroll}
          onLayout={handleLayout}
        />
      </ScrollErrorContext.Provider>
    );
  },
);

KeyboardAwareScrollView.displayName = 'KeyboardAwareScrollView';

export default KeyboardAwareScrollView;
