import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, StyleSheet, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import Icon from '@components/Icon';
import colors from '@utils/colors';

/** Native splash ile birebir aynı: assets/bootsplash/manifest.json (logo genişliği/yüksekliği). */
const LOGO_WIDTH = 170;
const LOGO_HEIGHT = 41;
const ICON_SIZE = 84;
const ICON_GAP = 28;

/** Sırayla belirip kaybolan hayvan ikonları; sonuncusu (pati) ekranda kalır. */
const ICONS = ['cat', 'dog', 'bird', 'rabbit', 'paw'] as const;

const IN_MS = 110;
const HOLD_MS = 130;
const OUT_MS = 80;
const FADE_OUT_MS = 280;
/** Logo bu sürede yüklenmezse yine de devam edilir. */
const LOGO_FALLBACK_MS = 1500;
/** "Hareketi azalt" açıkken ikonlar oynatılmaz; yalnızca kısa bir bekleme olur. */
const REDUCED_MOTION_MS = 400;

type AnimatedSplashProps = {
  /** Uygulama gösterilmeye hazır olduğunda true olur; animasyon ve bu koşul bitince splash kapanır. */
  ready: boolean;
  onFinish: () => void;
};

/**
 * Açılış animasyonu: mor zeminde sırayla beliren büyük beyaz hayvan ikonları ve altında "Peticim" yazısı. Native splash ile aynı
 * zemin/logo konumunu kullanır; logo yüklenince native splash gizlenir, böylece geçişte zıplama olmaz.
 */
const AnimatedSplash = ({ ready, onFinish }: AnimatedSplashProps) => {
  const iconValues = useRef(ICONS.map(() => new Animated.Value(0))).current;
  const rootOpacity = useRef(new Animated.Value(1)).current;
  const sequenceDone = useRef(false);
  const readyRef = useRef(ready);
  const finishing = useRef(false);
  // Logo yüklenmeden native splash kapatılmaz: aksi halde geçişte yazı kısa süre kaybolur.
  const [logoReady, setLogoReady] = useState(false);

  const finish = useRef(() => {
    if (finishing.current) return;
    finishing.current = true;
    Animated.timing(rootOpacity, {
      toValue: 0,
      duration: FADE_OUT_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(onFinish);
  }).current;

  const tryFinish = useRef(() => {
    if (sequenceDone.current && readyRef.current) finish();
  }).current;

  useEffect(() => {
    readyRef.current = ready;
    tryFinish();
  }, [ready, tryFinish]);

  useEffect(() => {
    if (logoReady) {
      BootSplash.hide({ fade: false });
      return;
    }
    // Görsel hiç yüklenmese bile splash'ta takılı kalınmasın.
    const fallback = setTimeout(() => setLogoReady(true), LOGO_FALLBACK_MS);
    return () => clearTimeout(fallback);
  }, [logoReady]);

  useEffect(() => {
    if (!logoReady) return;
    let cancelled = false;
    let animation: Animated.CompositeAnimation | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const markDone = () => {
      sequenceDone.current = true;
      tryFinish();
    };

    AccessibilityInfo.isReduceMotionEnabled().then(reduced => {
      if (cancelled) return;
      if (reduced) {
        iconValues[ICONS.length - 1].setValue(1);
        timer = setTimeout(markDone, REDUCED_MOTION_MS);
        return;
      }
      animation = Animated.sequence(
        ICONS.map((_, i) => {
          const isLast = i === ICONS.length - 1;
          return Animated.sequence([
            Animated.timing(iconValues[i], {
              toValue: 1,
              duration: IN_MS,
              easing: Easing.out(Easing.back(1.6)),
              useNativeDriver: true,
            }),
            Animated.delay(HOLD_MS),
            ...(isLast
              ? []
              : [
                  Animated.timing(iconValues[i], {
                    toValue: 0,
                    duration: OUT_MS,
                    easing: Easing.in(Easing.quad),
                    useNativeDriver: true,
                  }),
                ]),
          ]);
        }),
      );
      animation.start(({ finished }) => finished && markDone());
    });

    return () => {
      cancelled = true;
      animation?.stop();
      if (timer) clearTimeout(timer);
    };
  }, [iconValues, tryFinish, logoReady]);

  return (
    <Animated.View
      style={[styles.root, { opacity: rootOpacity }]}
      pointerEvents="auto"
    >
      <View style={styles.center}>
        <View style={styles.iconSlot}>
          {ICONS.map((name, i) => (
            <Animated.View
              key={name}
              style={[
                styles.icon,
                {
                  opacity: iconValues[i],
                  transform: [
                    {
                      scale: iconValues[i].interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.6, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Icon type="material-community" name={name} size={ICON_SIZE} color={colors.white} />
            </Animated.View>
          ))}
        </View>
        <Image
          source={require('@assets/images/splash_wordmark.png')}
          style={styles.logo}
          resizeMode="contain"
          onLoad={() => setLogoReady(true)}
          onError={() => setLogoReady(true)}
          accessibilityLabel="Peticim"
        />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Logo ekranın tam ortasında (native splash gibi); ikon alanı mutlak konumlu olduğundan logoyu kaydırmaz.
  center: { width: LOGO_WIDTH, height: LOGO_HEIGHT },
  logo: { width: LOGO_WIDTH, height: LOGO_HEIGHT },
  iconSlot: {
    position: 'absolute',
    bottom: LOGO_HEIGHT + ICON_GAP,
    left: 0,
    right: 0,
    height: ICON_SIZE,
    alignItems: 'center',
  },
  icon: { position: 'absolute', top: 0 },
});

export default AnimatedSplash;
