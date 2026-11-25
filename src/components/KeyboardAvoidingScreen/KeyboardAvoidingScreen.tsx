import React from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, StyleProp, View, ViewStyle } from 'react-native';

type KeyboardAvoidingScreenProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** iOS'ta React Native'in `KeyboardAvoidingView` davranışı; verilmezse iOS'ta hiçbir şey yapılmaz. */
  iosBehavior?: 'padding' | 'height' | 'position';
};

/**
 * Klavye açılınca alttaki sabit düğme çubuğunu (ör. "Devam Et / Geri") KLAVYENİN ÜSTÜNE TAŞIMAZ: çubuk sayfanın dibinde,
 * klavyenin altında kalır; kullanıcı klavyeyi kapatıp düğmeye basar. İçeriğin klavye altında kalmaması
 * `KeyboardAwareScrollView` tarafından sağlanır (son alana kaydırabilmek için içeriğin altına klavye kadar boşluk ekler
 * ve odaktaki alanı klavyenin üstüne kaydırır).
 *
 * Android 15+ uygulamayı kenardan kenara çizdiği için pencere klavyeyle küçülmez; bu yüzden Android'de bu sarmalayıcı
 * yalnızca bir kapsayıcıdır. iOS'ta `iosBehavior` verilirse (ör. içinde düğme olan giriş/kayıt formları) React Native'in
 * `KeyboardAvoidingView`'ı kullanılır; verilmezse her ekran kendi yönteminden (`automaticallyAdjustKeyboardInsets`) yararlanır.
 */
const KeyboardAvoidingScreen = ({ children, style, iosBehavior }: KeyboardAvoidingScreenProps) => {
  if (Platform.OS === 'ios') {
    return (
      <KeyboardAvoidingView style={[styles.flex, style]} behavior={iosBehavior}>
        {children}
      </KeyboardAvoidingView>
    );
  }
  return <View style={[styles.flex, style]}>{children}</View>;
};

const styles = StyleSheet.create({ flex: { flex: 1 } });

export default KeyboardAvoidingScreen;
