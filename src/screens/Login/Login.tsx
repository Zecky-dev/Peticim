import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
  RouteProp,
} from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Formik } from 'formik';
import { loginValidationSchema } from '@utils/validationSchemas';
import { showToast } from '@config/toastConfig';
import { useAuth } from '@context/AuthContext';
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
import styles from './Login.style';

const Login = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, 'Login'>>();
  const { login, refreshUserDetails } = useAuth();

  const [isSubmitted, setIsSubmitted] = useState(false);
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
    try {
      await login(email, password);
      refreshUserDetails();
    } catch (error: any) {
      showToast({
        type: 'error',
        text1: 'Hata',
        text2: error.code
          ? generateFirebaseErrorMessage(error.code)
          : 'Bilinmeyen bir hata oluştu, tekrar deneyiniz.',
      });
    }
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="E-posta ile Giriş" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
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
                  backgroundColor={colors.primaryStrong}
                  rightIcon={<Icon name="arrow-right" type="feather" size={20} color={colors.white} />}
                  disabled={isSubmitting}
                  onPress={() => {
                    setIsSubmitted(true);
                    handleSubmit();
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
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default Login;
