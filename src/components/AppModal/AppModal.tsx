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
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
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

type SheetProps = Omit<AppModalProps, 'visible'> & {
  progress: Animated.Value;
};

const Sheet = ({
  progress,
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
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [scrollResetKey]);
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [Dimensions.get('window').height, 0],
  });

  return (
    <View style={styles.root}>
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
            {children}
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
            {children}
          </View>
        )}

        {!!footer && (
          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(insets.bottom, 16) },
            ]}
          >
            {footer}
          </View>
        )}
        {!footer && <View style={{ height: Math.max(insets.bottom, 12) }} />}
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
  const progress = useRef(new Animated.Value(0)).current;
  const visibleRef = useRef(visible);
  const onHiddenRef = useRef(onHidden);
  visibleRef.current = visible;
  onHiddenRef.current = onHidden;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(progress, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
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
          // iOS'ta yerel kapanış sonradan biter; geri çağrı Modal'ın onDismiss'inde çalışır.
          if (Platform.OS !== 'ios') onHiddenRef.current?.();
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={rest.onClose}
      // iOS: modal yerel olarak tamamen kapandıktan sonra (kamera/galeri bunun üstünde açılabilir).
      onDismiss={() => onHiddenRef.current?.()}
    >
      <SafeAreaProvider>
        <Sheet progress={progress} {...rest} />
        <ModalToast />
      </SafeAreaProvider>
    </Modal>
  );
};

export default AppModal;
