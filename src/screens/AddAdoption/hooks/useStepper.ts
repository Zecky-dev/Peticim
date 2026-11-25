import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler } from 'react-native';
import type { KeyboardAwareScrollViewHandle } from '@components/KeyboardAwareScrollView';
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
  const scrollRef = useRef<KeyboardAwareScrollViewHandle>(null);
  const transitioning = useRef(false);
  // Yeni adım ekrana basıldıktan sonra başlatılacak giriş animasyonunun yönü (yoksa null).
  const pendingEnter = useRef<number | null>(null);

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
        // İçerik (opaklık 0) görünmezken yeni adım yerleştirilir; giriş animasyonu, yeni adım gerçekten
        // ekrana basıldıktan sonra (aşağıdaki efekt) başlar. Aksi halde Android'de eski adım kısa süre
        // yeniden belirip kaybolur (titreme).
        pendingEnter.current = direction;
        setStep(target);
      });
    },
    [step, slide],
  );

  useEffect(() => {
    const direction = pendingEnter.current;
    if (direction === null) return;
    pendingEnter.current = null;
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    slide.setValue(direction);
    // Bir kare bekle: yeni içeriğin yerleşimi bitmeden görünür olmasın.
    const frame = requestAnimationFrame(() => {
      Animated.spring(slide, {
        toValue: 0,
        friction: 9,
        tension: 90,
        useNativeDriver: true,
      }).start(() => {
        transitioning.current = false;
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [step, slide]);

  const next = async () => {
    const errors = await form.validateForm();
    const fields = stepFields(step, isLostListing(form.values));
    if (fields.some(field => errors[field])) {
      fields.forEach(field => form.setFieldTouched(field, true));
      // Hatalar ekrana basılınca ilk hataya kaydır (görünür değilse).
      scrollRef.current?.scrollToFirstError();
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
