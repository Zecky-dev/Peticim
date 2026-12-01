import React, { useState, useCallback, useRef } from 'react';
import {
  Keyboard,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
  RouteProp,
} from '@react-navigation/native';
import { Formik } from 'formik';
import type { AuthNavigation, AuthStackParamList } from 'types/navigation';
import { loginValidationSchema } from './validation';
import { useAuth } from '@context/AuthContext';
import { showAuthErrorToast } from '../utils/authErrors';
import {
  Button,
  Icon,
  Input,
  KeyboardAvoidingScreen,
  KeyboardAwareScrollView,
  ScreenHeader,
} from '@components';
import type { KeyboardAwareScrollViewHandle } from '@components/KeyboardAwareScrollView';
import IconBadge from '../components/IconBadge';
import TextLink from '../components/TextLink';
import colors from '@utils/colors';
import styles from './Login.style';

const Login = () => {
  const navigation =
    useNavigation<AuthNavigation>();
  const route = useRoute<RouteProp<AuthStackParamList, 'Login'>>();
  const { login, refreshUserDetails } = useAuth();

  const [isSubmitted, setIsSubmitted] = useState(false);
  const scrollRef = useRef<KeyboardAwareScrollViewHandle>(null);
  const initialValues = {
    email: route.params?.prefilledEmail || '',
    password: '',
  };

  useFocusEffect(
    useCallback(() => {
      setIsSubmitted(false);
    }, []),
  );

  const handleLogin = async (email: string, password: string) => {
    // Giriş sonrası açılan ekranda klavye/odak kalmasın.
    Keyboard.dismiss();
    try {
      await login(email, password);
      refreshUserDetails();
    } catch (error) {
      showAuthErrorToast(error);
    }
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="E-posta ile Giriş" />
      <KeyboardAvoidingScreen iosBehavior="padding">
        <KeyboardAwareScrollView ref={scrollRef}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Formik
            initialValues={initialValues}
            validationSchema={loginValidationSchema}
            onSubmit={async (values, { setSubmitting }) => {
              await handleLogin(values.email, values.password);
              setSubmitting(false);
            }}
            enableReinitialize
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              values,
              errors,
              touched,
              isSubmitting,
            }) => (
              <View>
                <IconBadge name="login" />
                <Text style={styles.title}>Hoş Geldiniz 💜</Text>
                <Text style={styles.subtitle}>
                  Peticim hesabınıza giriş yaparak sevimli dostlarımızı
                  keşfetmeye devam edin.
                </Text>

                <View style={styles.form}>
                  <Input
                    variant="pill"
                    label="E-posta Adresi"
                    leftIcon="email-outline"
                    placeholder="ornek@email.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={values.email}
                    onChangeText={handleChange('email')}
                    onBlur={handleBlur('email')}
                    error={
                      errors.email && touched.email && isSubmitted
                        ? errors.email
                        : ''
                    }
                  />
                  <Input
                    variant="pill"
                    label="Şifre"
                    leftIcon="lock-outline"
                    placeholder="••••••••"
                    secureContent
                    maxLength={12}
                    autoCapitalize="none"
                    value={values.password}
                    onChangeText={handleChange('password')}
                    onBlur={handleBlur('password')}
                    error={
                      errors.password && touched.password && isSubmitted
                        ? errors.password
                        : ''
                    }
                  />
                  <TouchableOpacity
                    style={styles.forgot}
                    hitSlop={8}
                    onPress={() =>
                      navigation.navigate('ForgotPassword', {
                        prefilledEmail: values.email,
                      })
                    }
                  >
                    <Text style={styles.forgotText}>Şifremi Unuttum?</Text>
                  </TouchableOpacity>
                </View>

                <Button
                  label="Giriş Yap"
                  shape="pill"
                  backgroundColor={colors.primaryLight}
                  rightIcon={<Icon name="arrow-right" type="feather" size={20} color={colors.white} />}
                  disabled={isSubmitting}
                  onPress={() => {
                    setIsSubmitted(true);
                    handleSubmit();
                    // Doğrulama hatası varsa ilk hataya kaydır.
                    scrollRef.current?.scrollToFirstError();
                  }}
                />
              </View>
            )}
          </Formik>

          <View style={styles.footer}>
            <TextLink
              text="Henüz bir hesabın yok mu?"
              linkLabel="Kayıt Ol"
              chevron
              onPress={() => navigation.navigate('Register')}
            />
          </View>
        </KeyboardAwareScrollView>
      </KeyboardAvoidingScreen>
    </View>
  );
};

export default Login;
