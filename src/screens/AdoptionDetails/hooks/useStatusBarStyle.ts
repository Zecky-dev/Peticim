import { useCallback } from 'react';
import { StatusBar } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

/**
 * Ekran odaktayken durum çubuğu yazı rengini ayarlar.
 * 'light': koyu zemin üstünde beyaz, 'dark': açık zemin üstünde koyu.
 */
export const useStatusBarStyle = (style: 'light' | 'dark') => {
  useFocusEffect(
    useCallback(() => {
      StatusBar.setBarStyle(style === 'light' ? 'light-content' : 'dark-content', true);
      return () => {
        StatusBar.setBarStyle('dark-content', true);
      };
    }, [style]),
  );
};
