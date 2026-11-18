import React, { useEffect, useState } from 'react';
import { Keyboard, Platform, Text, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '@context/AuthContext';
import { isValidEmail, isEmpty } from '@utils/basicValidations';
import { showToast } from '@config/toastConfig';
import { generateFirebaseErrorMessage } from '@firebase/helpers/generateFirebaseErrorMessage';
import {
  Button,
  Icon,
  IconBadge,
  Input,
  ScreenHeader,
  TextLink,
} from '@components';
import colors from '@utils/colors';
import styles from './ForgotPassword.style';

const ForgotPassword = () => {
  const route = useRoute<RouteProp<AuthStackParamList, 'ForgotPassword'>>();
  const navigation = useNavigation();
  const [email, setEmail] = useState(route.params?.prefilledEmail || '');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { passwordReset } = useAuth();
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const keyboardVisible = keyboardHeight > 0;

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, e =>
      setKeyboardHeight(e.endCoordinates.height),
    );
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardHeight(0));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const validate = (value: string) => {
    if (isEmpty(value)) return 'E-posta alanı boş bırakılamaz.';
    if (!isValidEmail(value)) return 'Lütfen geçerli bir e-posta adresi girin.';
    return '';
  };
  const error = validate(email);

  const handleForgotPassword = async () => {
    setIsSubmitted(true);
    if (error) return;
    try {
      await passwordReset(email);
      showToast({
        type: 'info',
        text1: 'E-posta Kontrolü',
        text2:
          'Girmiş olduğunuz e-posta adresine (hesabınız varsa) şifre sıfırlama bağlantısı gönderildi.',
        duration: 'long',
      });
      navigation.goBack();
    } catch (e: any) {
      showToast({
        type: 'error',
        text1: 'Hata',
        text2: e.code
          ? generateFirebaseErrorMessage(e.code)
          : 'Bilinmeyen bir hata oluştu, tekrar deneyiniz.',
      });
    }
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Şifremi Unuttum" />
      <View
        style={[
          styles.flex,
          // Animasyonsuz: klavye açılır açılmaz içerik anında yukarı çıkar.
          Platform.OS === 'ios' && { paddingBottom: keyboardHeight },
        ]}
      >
        <View style={styles.body}>
          <IconBadge name="lock-reset" />
          <Text style={styles.title}>Şifrenizi mi Unuttunuz?</Text>
          <Text style={styles.subtitle}>
            Kayıtlı e-posta adresinizi girin, size şifrenizi sıfırlamanız için
            güvenli bir bağlantı gönderelim.
          </Text>
          <View style={styles.form}>
            <Input
              variant="pill"
              label="E-posta Adresi"
              leftIcon="email-outline"
              autoCapitalize="none"
              placeholder="ornek@email.com"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              error={isSubmitted ? error : ''}
            />
            <Button
              label="Sıfırlama Bağlantısı Gönder"
              shape="pill"
              backgroundColor={colors.primaryLight}
              rightIcon={
                <Icon
                  name="arrow-right"
                  type="feather"
                  size={20}
                  color={colors.white}
                />
              }
              onPress={handleForgotPassword}
            />
          </View>
        </View>
        {!keyboardVisible && (
          <View style={styles.footer}>
            <TextLink
              text="Giriş ekranına dönmek için"
              linkLabel="Giriş Yap"
              chevron
              onPress={() => navigation.goBack()}
            />
          </View>
        )}
      </View>
    </View>
  );
};

export default ForgotPassword;
