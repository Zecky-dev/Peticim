import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Icon } from '@components';
import colors from '@utils/colors';
import { TOTAL_STEPS } from '../../constants';
import styles from '../../AddAdoption.style';

type StepFooterProps = {
  step: number;
  onBack: () => void;
  onNext: () => void;
  onSubmit: () => void;
};

/** Sabit alt eylem çubuğu: geri / devam et / yayınla. */
const StepFooter = ({ step, onBack, onNext, onSubmit }: StepFooterProps) => {
  const insets = useSafeAreaInsets();
  const isLast = step === TOTAL_STEPS;

  const nextButton = (
    <Button
      label="Devam Et"
      shape="pill"
      backgroundColor={colors.primaryLight}
      additionalStyles={step === 1 ? undefined : { container: styles.nextButton }}
      rightIcon={<Icon name="arrow-right" size={22} color={colors.white} />}
      onPress={onNext}
    />
  );

  return (
    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      {step === 1 ? (
        nextButton
      ) : (
        <View style={styles.footerRow}>
          <Button
            label="Geri"
            shape="pill"
            backgroundColor={colors.primarySoft}
            labelColor={colors.primaryStrong}
            additionalStyles={{ container: styles.backButton }}
            icon={<Icon name="arrow-left" size={20} color={colors.primaryStrong} />}
            onPress={onBack}
          />
          {isLast ? (
            <Button
              label="İlanı Yayınla"
              shape="pill"
              backgroundColor={colors.primaryLight}
              additionalStyles={{ container: styles.nextButton }}
              icon={<Icon name="check" size={22} color={colors.white} />}
              onPress={onSubmit}
            />
          ) : (
            nextButton
          )}
        </View>
      )}
    </View>
  );
};

export default StepFooter;
