import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useBottomInset } from '@hooks/useBottomInset';
import { useKeyboardHeight } from '@hooks/useKeyboardHeight';
import Icon from '@components/Icon';
import colors from '@utils/colors';
import ModalToast from '@components/ModalToast';
import styles from './AppModal.style';

export type AppModalProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  /** Başlığın solunda gösterilen ikon (material-community adı). */
  icon?: string;
  /** Gövde içeriği. */
  children: React.ReactNode;
  /** Sabit alt alan (ör. buton). Kaydırmadan bağımsız her zaman görünür. */
  footer?: React.ReactNode;
  /** Gövde ScrollView içinde mi gösterilsin? (varsayılan: true) */
  scrollable?: boolean;
  /** Başlığı ortalar (ikon yoksa). */
  centerTitle?: boolean;
  /** Sayfa yüksekliği (ekranın yüzdesi). Varsayılan: 88%. */
  height?: ViewStyle['height'] | 'auto';
  /** Dış alana dokununca kapansın mı? (varsayılan: true) */
  dismissOnBackdrop?: boolean;
  /** Değiştiğinde gövde kaydırması başa döner (ör. aynı modalda içerik değişince). */
  scrollResetKey?: string;
  /** Kapanış animasyonu bitip modal ekrandan kalktıktan sonra çağrılır (ör. ardından kamera/galeri açmak için). */
  onHidden?: () => void;
};

/** Açılış animasyonu başladıktan sonra gövdenin bağlanmasını bekleten süre (ms). */
const CONTENT_DELAY_MS = 60;

type SheetProps = Omit<AppModalProps, 'visible'> & {
  progress: Animated.Value;
  /** Ağır gövdenin (uzun liste, görsel, markdown) bağlanıp bağlanmayacağı; açılış animasyonu başladıktan sonra true olur. */
  contentReady: boolean;
};

const Sheet = ({
  progress,
  contentReady,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
  scrollable = true,
  centerTitle = false,
  height = '88%',
  dismissOnBackdrop = true,
  scrollResetKey,
}: SheetProps) => {
  const keyboardHeight = useKeyboardHeight();
  const footerInset = useBottomInset(16, true);
  const plainInset = useBottomInset(12, true);
  const scrollRef = useRef<ScrollView>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [scrollResetKey]);
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [Dimensions.get('window').height, 0],
  });

  return (
    // Klavye açılınca sayfa klavyenin üstüne çıkar (içindeki arama/giriş alanı örtülmesin).
    <View style={[styles.root, { paddingBottom: keyboardHeight }]}>
      {/* Perde yerinde sabit kalır, yalnızca solar; sayfa ayrı kayar. */}
      <Animated.View style={[styles.backdrop, { opacity: progress }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={dismissOnBackdrop ? onClose : undefined}
        />
      </Animated.View>
      <Animated.View
        style={[
          styles.sheet,
          height === 'auto' ? undefined : { height },
          { transform: [{ translateY }] },
        ]}
      >
        <View style={styles.grabber} />

        <View style={styles.header}>
          {centerTitle && <View style={styles.closeSpacer} />}
          {!!icon && (
            <View style={styles.iconBadge}>
              <Icon
                name={icon}
                type="material-community"
                size={24}
                color={colors.primaryStrong}
              />
            </View>
          )}
          <View style={styles.headerText}>
            <Text
              style={[styles.title, centerTitle && styles.titleCentered]}
              numberOfLines={2}
            >
              {title}
            </Text>
            {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          </View>
          <TouchableOpacity hitSlop={12} onPress={onClose} style={styles.close}>
            <Icon
              name="x"
              type="feather"
              size={22}
              color={colors.textPrimary}
            />
          </TouchableOpacity>
        </View>

        {scrollable ? (
          <ScrollView
            ref={scrollRef}
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            {contentReady ? children : null}
          </ScrollView>
        ) : (
          <View
            style={[
              height === 'auto' ? null : styles.body,
              styles.bodyContent,
              // Otomatik yükseklikte alt boşluk dar tutulur (içerik altında gereksiz boşluk kalmasın).
              height === 'auto' && { paddingBottom: 8 },
            ]}
          >
            {contentReady ? children : null}
          </View>
        )}

        {!!footer && (
          <View
            style={[
              styles.footer,
              { paddingBottom: footerInset },
            ]}
          >
            {footer}
          </View>
        )}
        {!footer && <View style={{ height: plainInset }} />}
      </Animated.View>
    </View>
  );
};

/**
 * Uygulama genelinde kullanılan alt sayfa (bottom sheet) modalı.
 *
 * <AppModal visible={open} onClose={close} title="Başlık" icon="information-outline"
 *           footer={<Button .../>}>
 *   ...içerik...
 * </AppModal>
 */
const AppModal = ({ visible, onHidden, ...rest }: AppModalProps) => {
  // Kapanış animasyonu bitene kadar Modal ekranda tutulur.
  const [mounted, setMounted] = useState(visible);
  // Gövde, sayfa kaymaya başladıktan hemen sonra bağlanır: ağır içerik (uzun liste, görseller, uzun metin) ilk karelerde
  // açılışı geciktirmesin. `height="auto"` sayfalarda gövde hemen bağlanır (yükseklik içeriğe bağlı, zıplamasın).
  const [contentReady, setContentReady] = useState(false);
  const contentTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const progress = useRef(new Animated.Value(0)).current;
  const visibleRef = useRef(visible);
  const mountedRef = useRef(mounted);
  mountedRef.current = mounted;
  const onHiddenRef = useRef(onHidden);
  visibleRef.current = visible;
  onHiddenRef.current = onHidden;

  // Açılış animasyonu, Modal penceresi gerçekten ekrana geldikten sonra (onShow) başlar; aksi halde
  // Android'de ilk kareler kaçar ve sayfa yumuşak kaymak yerine ani belirir.
  const openAnimation = () => {
    if (!visibleRef.current) return;
    Animated.timing(progress, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    if (contentTimer.current) clearTimeout(contentTimer.current);
    contentTimer.current = setTimeout(() => setContentReady(true), CONTENT_DELAY_MS);
  };

  useEffect(() => {
    if (visible) {
      progress.stopAnimation();
      // Kapanış sürerken yeniden açılırsa Modal zaten ekrandadır ve onShow gelmez; doğrudan başlat.
      if (mountedRef.current) openAnimation();
      else setMounted(true);
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: 220,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        // Animasyon kesilirse (ör. uygulama arka plana gittiğinde) ama hâlâ kapalı olması gerekiyorsa
        // modal yine de kaldırılır; aksi halde görünmez bir katman dokunmaları yutar.
        if (finished || !visibleRef.current) {
          setMounted(false);
          setContentReady(false);
          // iOS'ta yerel kapanış sonradan biter; geri çağrı Modal'ın onDismiss'inde çalışır.
          if (Platform.OS !== 'ios') onHiddenRef.current?.();
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  useEffect(
    () => () => {
      if (contentTimer.current) clearTimeout(contentTimer.current);
    },
    [],
  );

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onShow={openAnimation}
      onRequestClose={rest.onClose}
      // iOS: modal yerel olarak tamamen kapandıktan sonra (kamera/galeri bunun üstünde açılabilir).
      onDismiss={() => onHiddenRef.current?.()}
    >
      <SafeAreaProvider>
        <Sheet
          progress={progress}
          contentReady={contentReady || rest.height === 'auto'}
          {...rest}
        />
        <ModalToast />
      </SafeAreaProvider>
    </Modal>
  );
};

export default AppModal;
