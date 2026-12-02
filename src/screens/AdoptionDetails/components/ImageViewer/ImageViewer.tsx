import React, {
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Dimensions,
  Image,
  Modal,
  GestureResponderEvent,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  useSafeAreaInsets,
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import Icon from '@components/Icon';
import colors from '@utils/colors';
import ModalToast from '@components/ModalToast';

type ImageViewerProps = {
  visible: boolean;
  images: { url: string }[];
  initialIndex?: number;
  onClose: () => void;
};

const { width, height } = Dimensions.get('window');

/** Üst çubuğun (sayaç + kapat) fotoğrafın üstünde kalan sabit alanı: buton yüksekliği + üst/alt boşluk. */
const TOP_BAR_BUTTON = 40;
const TOP_BAR_PADDING = 8;

// Yatay kaydırma bileşeni (FlatList/ScrollView) dikey sürüklemeyi yuttuğu için sayfa geçişi
// ve aşağı çekerek kapatma tek bir sürükleme yöneticisiyle, kaydırma bileşeni olmadan yapılır.
const Viewer = ({
  images,
  initialIndex = 0,
  onClose,
}: Omit<ImageViewerProps, 'visible'>) => {
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(initialIndex);
  const indexRef = useRef(initialIndex);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const count = images.length;
  // Fotoğraflar üst çubuğun altındaki alanda gösterilir; çubuk fotoğrafın üzerine binmez,
  // böylece sayaç ve kapat butonu fotoğrafın rengine bağlı olmadan hep siyah zeminde görünür.
  const topBarHeight = insets.top + TOP_BAR_PADDING * 2 + TOP_BAR_BUTTON;
  const photoHeight = height - topBarHeight - insets.bottom;

  // x, tüm şeridin konumudur (-index * width). Sayfalar sabit konumlarda durur; kaydırınca yalnızca
  // x değişir, sayfa değişimi sırasında hiçbir değer sıfırlanmaz (geri-ileri oynama olmaz).
  const x = useRef(new Animated.Value(-initialIndex * width)).current;
  const y = useRef(new Animated.Value(0)).current; // dikey sürükleme
  const xVal = useRef(-initialIndex * width);
  const axis = useRef<'h' | 'v' | null>(null);

  useEffect(() => {
    const id = x.addListener(({ value }) => {
      xVal.current = value;
    });
    return () => x.removeListener(id);
  }, [x]);

  useEffect(() => {
    setIndex(initialIndex);
    indexRef.current = initialIndex;
    x.setValue(-initialIndex * width);
  }, [initialIndex, x]);

  const settle = () =>
    Animated.parallel([
      Animated.spring(x, {
        toValue: -indexRef.current * width,
        friction: 9,
        useNativeDriver: false,
      }),
      Animated.spring(y, { toValue: 0, friction: 8, useNativeDriver: false }),
    ]).start();

  // Sürükleme, tepki-sistemi (PanResponder) yerine ham dokunma olaylarıyla izlenir: Modal içinde
  // PanResponder'ın sahiplik müzakeresi tetiklenmiyordu; ham olaylar ise her zaman gelir.
  const touch = useRef({ x0: 0, y0: 0, t0: 0, dx: 0, dy: 0, base: 0, active: false });

  const onTouchStart = (e: GestureResponderEvent) => {
    const { pageX, pageY } = e.nativeEvent;
    x.stopAnimation();
    y.stopAnimation();
    touch.current = {
      x0: pageX,
      y0: pageY,
      t0: Date.now(),
      dx: 0,
      dy: 0,
      base: xVal.current, // animasyon sürerken bile bulunduğu yerden devam eder
      active: true,
    };
    axis.current = null;
  };

  const onTouchMove = (e: GestureResponderEvent) => {
    const t = touch.current;
    if (!t.active || e.nativeEvent.touches.length > 1) return;
    const dx = e.nativeEvent.pageX - t.x0;
    const dy = e.nativeEvent.pageY - t.y0;
    t.dx = dx;
    t.dy = dy;
    if (!axis.current) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; // küçük titremeler yok sayılır
      axis.current = Math.abs(dy) > Math.abs(dx) ? 'v' : 'h';
    }
    if (axis.current === 'v') {
      y.setValue(dy);
      return;
    }
    // Uçlarda direnç: ilk/son fotoğrafın ötesine üçte biri hızla gidilir.
    const min = -(count - 1) * width;
    let target = t.base + dx;
    if (target > 0) target = target / 3;
    else if (target < min) target = min + (target - min) / 3;
    x.setValue(target);
  };

  const onTouchEnd = () => {
    const t = touch.current;
    if (!t.active) return;
    t.active = false;
    const dt = Math.max(Date.now() - t.t0, 1);
    if (axis.current === 'v') {
      const vy = Math.abs(t.dy) / dt; // px/ms
      if (Math.abs(t.dy) > 110 || vy > 0.9) {
        Animated.timing(y, {
          toValue: t.dy > 0 ? height : -height,
          duration: 180,
          useNativeDriver: false,
        }).start(() => closeRef.current());
      } else {
        settle();
      }
      return;
    }
    if (axis.current === 'h') {
      const i = indexRef.current;
      const next = t.dx < 0 ? i + 1 : i - 1;
      const vx = Math.abs(t.dx) / dt;
      const passes = Math.abs(t.dx) > width * 0.2 || vx > 0.4;
      if (passes && next >= 0 && next < count) {
        indexRef.current = next;
        setIndex(next); // sayaç ve komşu sayfalar hemen güncellenir; şerit zaten bu konuma gidiyor
        Animated.timing(x, {
          toValue: -next * width,
          duration: 200,
          useNativeDriver: false,
        }).start();
      } else {
        settle();
      }
    }
  };

  const backdropOpacity = y.interpolate({
    inputRange: [-height / 2, 0, height / 2],
    outputRange: [0.2, 1, 0.2],
    extrapolate: 'clamp',
  });

  // Yalnızca mevcut ve komşu fotoğraflar çizilir (bellek için); her biri sabit konumundadır.
  const pages = [index - 1, index, index + 1].filter(i => i >= 0 && i < count);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: backdropOpacity }]}
      />
      <Animated.View
        style={[styles.content, { transform: [{ translateY: y }] }]}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
      >
        <Animated.View
          style={[StyleSheet.absoluteFill, { transform: [{ translateX: x }] }]}
        >
          {pages.map(i => (
            <View
              key={i}
              style={[
                styles.page,
                { left: i * width, top: topBarHeight, height: photoHeight },
              ]}
            >
              <Image
                source={{ uri: images[i].url }}
                style={[styles.image, { height: photoHeight }]}
                resizeMode="contain"
              />
            </View>
          ))}
        </Animated.View>
      </Animated.View>
      <View
        style={[styles.topBar, { top: insets.top + TOP_BAR_PADDING }]}
        pointerEvents="box-none"
      >
        <View style={styles.counter}>
          <Text style={styles.counterText}>
            {index + 1} / {count}
          </Text>
        </View>
        <TouchableOpacity activeOpacity={0.8} onPress={onClose} style={styles.close}>
          <Icon name="close" size={22} color={colors.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

/** Fotoğrafları tam ekran, siyah zeminde gösterir: yana kaydırınca geçer, aşağı çekince kapanır. */
const ImageViewer = ({ visible, ...rest }: ImageViewerProps) => (
  <Modal
    visible={visible}
    animationType="fade"
    transparent
    statusBarTranslucent
    navigationBarTranslucent
    onRequestClose={rest.onClose}
  >
    <SafeAreaProvider>
      <Viewer {...rest} />
      <ModalToast />
    </SafeAreaProvider>
  </Modal>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  backdrop: { backgroundColor: '#000' },
  content: { flex: 1 },
  page: {
    position: 'absolute',
    width,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width },
  topBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  counter: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  counterText: {
    color: colors.white,
    fontFamily: 'Comfortaa-Bold',
    fontWeight: '700',
    fontSize: 13,
  },
  close: {
    width: TOP_BAR_BUTTON,
    height: TOP_BAR_BUTTON,
    borderRadius: TOP_BAR_BUTTON / 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ImageViewer;
