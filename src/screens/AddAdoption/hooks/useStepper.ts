import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, ScrollView } from 'react-native';
import { stepFields, TOTAL_STEPS } from '../constants';
import type { AdoptionForm } from '../types';
import { isLostListing } from '../utils';

/**
 * Adım adım ilerleme: adım geçişinde mevcut içerik yana kayıp solar, yenisi karşı yönden gelir.
 * İleri geçmeden önce adımın alanları doğrulanır; Android geri tuşu bir önceki adıma döner.
 */
export const useStepper = (form: AdoptionForm) => {
  const [step, setStep] = useState(1);
  const slide = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ScrollView>(null);
  const transitioning = useRef(false);

  const goTo = useCallback(
    (target: number) => {
      if (target === step || transitioning.current) return;
      transitioning.current = true;
      const direction = target > step ? 1 : -1;
      Animated.timing(slide, {
        toValue: -direction,
        duration: 140,
        useNativeDriver: true,
      }).start(() => {
        setStep(target);
        scrollRef.current?.scrollTo({ y: 0, animated: false });
        slide.setValue(direction);
        Animated.spring(slide, {
          toValue: 0,
          friction: 9,
          tension: 90,
          useNativeDriver: true,
        }).start(() => {
          transitioning.current = false;
        });
      });
    },
    [step, slide],
  );

  const next = async () => {
    const errors = await form.validateForm();
    const fields = stepFields(step, isLostListing(form.values));
    if (fields.some(field => errors[field])) {
      fields.forEach(field => form.setFieldTouched(field, true));
      return;
    }
    goTo(Math.min(TOTAL_STEPS, step + 1));
  };

  const previous = useCallback(() => goTo(Math.max(1, step - 1)), [goTo, step]);

  /** İlk adıma dönüp animasyonu sıfırlar (ekran her odaklandığında form temizlenir). */
  const reset = useCallback(() => {
    setStep(1);
    slide.setValue(0);
    transitioning.current = false;
  }, [slide]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step <= 1) return false;
      previous();
      return true;
    });
    return () => subscription.remove();
  }, [step, previous]);

  return { step, slide, scrollRef, goTo, next, previous, reset };
};
