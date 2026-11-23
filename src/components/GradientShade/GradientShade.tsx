import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

type GradientShadeProps = {
  /** Gölgenin yüksekliği. */
  height?: number;
  /** En koyu (alt) noktadaki saydamsızlık. */
  maxOpacity?: number;
  style?: ViewStyle;
  /** 'top': gölge üstten başlar. */
  position?: 'top' | 'bottom';
};

const STEPS = 24;

/**
 * Alttan üste doğru yumuşakça açılan siyah gölge (görsel üzerindeki yazılar için).
 * Doğrusal gradyan paketi olmadan, üst üste binen ince şeritlerle çizilir.
 */
const GradientShade = ({
  height = 240,
  maxOpacity = 0.75,
  style,
  position = 'bottom',
}: GradientShadeProps) => (
  <View
    pointerEvents="none"
    style={[
      styles.container,
      position === 'top' ? { top: 0, bottom: undefined } : null,
      { height },
      style,
    ]}
  >
    {Array.from({ length: STEPS }).map((_, i) => {
      const t = position === 'top' ? 1 - i / STEPS : (i + 1) / STEPS;
      return (
        <View
          key={i}
          style={{
            flex: 1,
            backgroundColor: `rgba(0,0,0,${(maxOpacity * t * t).toFixed(3)})`,
          }}
        />
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  container: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});

export default GradientShade;
