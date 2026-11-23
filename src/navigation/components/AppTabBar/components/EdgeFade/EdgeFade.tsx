import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

type EdgeFadeProps = {
  /** Hangi kenarda, kenarda en yoğun olacak şekilde. */
  position: 'top' | 'bottom';
  height: number;
  style?: ViewStyle;
};

// Her şerit ~2px: kademeler gözle ayırt edilemez.
const STEP_HEIGHT = 2;
// colors.screenBackground (#F8F9FF) bileşenleri
const [R, G, B] = [248, 249, 255];

/**
 * Sayfa renginde, kenardan içeri doğru yumuşakça saydamlaşan örtü.
 * İçerik kenara kaydığında sert bir çizgi yerine bulanık bir geçiş görünür.
 * Doğrusal gradyan paketi olmadığından ince şeritlerle çizilir.
 */
const EdgeFade = ({ position, height, style }: EdgeFadeProps) => {
  const steps = Math.max(8, Math.round(height / STEP_HEIGHT));
  return (
    <View
      pointerEvents="none"
      style={[
        styles.base,
        position === 'top' ? { top: 0 } : { bottom: 0 },
        { height },
        style,
      ]}
    >
      {Array.from({ length: steps }).map((_, i) => {
        // top: en üst şerit opak; bottom: en alt şerit opak.
        const x = i / (steps - 1);
        const t = position === 'top' ? 1 - x : x;
        // smoothstep: uçlarda yumuşak başlar ve biter.
        const alpha = 0.97 * t * t * (3 - 2 * t);
        return (
          <View
            key={i}
            style={{
              flex: 1,
              backgroundColor: `rgba(${R},${G},${B},${alpha.toFixed(3)})`,
            }}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  base: { position: 'absolute', left: 0, right: 0 },
});

export default EdgeFade;
