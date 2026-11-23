import React from 'react';
import { Text, View } from 'react-native';
import { STEP_TITLES, TOTAL_STEPS } from '../../constants';
import styles from '../../AddAdoption.style';

type StepHeaderProps = { step: number; title?: string };

/** "ADIM 2/8" rozeti, adım başlığı ve ilerleme çubuğu. */
const StepHeader = ({ step, title = STEP_TITLES[step - 1] }: StepHeaderProps) => (
  <>
    <View style={styles.stepHeader}>
      <View style={styles.stepPill}>
        <Text style={styles.stepPillText}>
          ADIM {step}/{TOTAL_STEPS}
        </Text>
      </View>
      <Text style={styles.stepTitle}>{title}</Text>
    </View>
    <View style={styles.progressRow}>
      {Array.from({ length: TOTAL_STEPS }, (_, i) => i + 1).map(n => (
        <View
          key={n}
          style={[styles.progressBar, n <= step && styles.progressBarActive]}
        />
      ))}
    </View>
  </>
);

export default StepHeader;
