import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/**
 * Ekran klavyesinin yüksekliği (kapalıyken 0). iOS'ta klavye açılmadan önce (`Will`), Android'de açıldıktan sonra
 * (`Did`) güncellenir.
 */
export const useKeyboardHeight = () => {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvent, e => setHeight(e.endCoordinates.height));
    const hide = Keyboard.addListener(hideEvent, () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return height;
};
