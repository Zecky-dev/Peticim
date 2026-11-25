import React, { useMemo } from 'react';
import { PixelRatio, StyleSheet, View, ViewStyle } from 'react-native';

type GradientShadeProps = {
  /** Gölgenin yüksekliği. */
  height?: number;
  /** En koyu (alt) noktadaki saydamsızlık. */
  maxOpacity?: number;
  style?: ViewStyle;
  /** 'top': gölge üstten başlar. */
  position?: 'top' | 'bottom';
};

// Katman sayısı görünüm sayısını belirler (listelerde her kartta iki gölge var): 20 katman bant olmadan pürüzsüz görünür.
const STEPS = 20;

/**
 * Alttan üste doğru yumuşakça açılan siyah gölge (görsel üzerindeki yazılar için).
 * Doğrusal gradyan paketi olmadan, üst üste binen katmanlarla çizilir: her katman koyu uca kadar uzanır
 * ve çok küçük bir saydamlık ekler. Yan yana şeritlerde Android'de oluşan ince çizgiler/bantlar bu yüzden görünmez.
 */
const GradientShade = React.memo(({
  height = 240,
  maxOpacity = 0.75,
  style,
  position = 'bottom',
}: GradientShadeProps) => {
  const isTop = position === 'top';

  const layers = useMemo(() => {
    // Katman i, koyu uçtan başlayıp yüksekliğin (STEPS - i) / STEPS kadarını kaplar (0. katman tamamını).
    // Açık uca doğru az katman üst üste bindiği için saydamlık düzgün azalır.
    // i. katmana kadar olan birikimli saydamlığın hedefi: maxOpacity * ((i + 0.5) / STEPS)^2.
    let previous = 0;
    return Array.from({ length: STEPS }).map((_, i) => {
      const cumulative = maxOpacity * Math.pow((i + 0.5) / STEPS, 2);
      // Önceki katmanlarla birleşince hedefi verecek tek katman saydamlığı.
      const alpha = Math.max(0, 1 - (1 - cumulative) / (1 - previous));
      previous = cumulative;
      const length = PixelRatio.roundToNearestPixel((height * (STEPS - i)) / STEPS);
      return { alpha, length };
    });
  }, [height, maxOpacity]);

  return (
    <View
      pointerEvents="none"
      style={[
        styles.container,
        isTop ? { top: 0, bottom: undefined } : null,
        { height },
        style,
      ]}
    >
      {layers.map(({ alpha, length }, i) => (
        <View
          key={i}
          style={[
            styles.layer,
            isTop ? { top: 0, height: length } : { bottom: 0, height: length },
            { backgroundColor: `rgba(0,0,0,${alpha.toFixed(4)})` },
          ]}
        />
      ))}
    </View>
  );
});

GradientShade.displayName = 'GradientShade';

const styles = StyleSheet.create({
  container: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  layer: { position: 'absolute', left: 0, right: 0 },
});

export default GradientShade;
