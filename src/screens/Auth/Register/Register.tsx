import React, { useRef, useState } from 'react';
import {
  View,
  Text,
} from 'react-native';
import { Formik } from 'formik';
import type { AuthNavigation } from 'types/navigation';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { showToast } from '@config/toastConfig';
import { registerValidationSchema } from './validation';
import { showAuthErrorToast } from '../utils/authErrors';
import { useAuth } from '@context/AuthContext';
import Checkbox from './components/Checkbox';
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
import LegalModal, { LegalDocType } from '../components/LegalModal';
import colors from '@utils/colors';
import styles from './Register.style';

const Register = () => {
  const { register } = useAuth();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const scrollRef = useRef<KeyboardAwareScrollViewHandle>(null);
  const [accepted, setAccepted] = useState(false);
  const [legalVisible, setLegalVisible] = useState(false);
  const [legalType, setLegalType] = useState<LegalDocType>('terms');
  const openLegal = (type: LegalDocType) => {
    setLegalType(type);
    setLegalVisible(true);
  };
  const navigation =
    useNavigation<AuthNavigation>();

  const handleRegister = async (
    email: string,
    password: string,
    otherData: { name: string; surname: string },
  ) => {
    try {
      await register(email.toLowerCase(), password, otherData);
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login', params: { prefilledEmail: email } }],
        }),
      );
      showToast({
        type: 'info',
        text1: 'Hesabını Doğrula',
        text2:
          'Girmiş olduğunuz e-posta adresinden e-posta adresinizi doğrulayın.',
        duration: 'long',
      });
    } catch (error) {
      showAuthErrorToast(error);
    }
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Kayıt Ol" />
      <KeyboardAvoidingScreen iosBehavior="padding">
        <KeyboardAwareScrollView ref={scrollRef}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Formik
            initialValues={{ name: '', surname: '', email: '', password: '' }}
            validationSchema={registerValidationSchema}
            onSubmit={async (values, { setSubmitting }) => {
              if (!accepted) {
                showToast({
                  type: 'error',
                  text1: 'Hata',
                  text2:
                    'Devam etmek için Kullanım Koşulları ve Gizlilik Politikası’nı kabul etmelisiniz.',
                });
                setSubmitting(false);
                return;
              }
              const otherData = { name: values.name, surname: values.surname };
              await handleRegister(values.email, values.password, otherData);
              setSubmitting(false);
            }}
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              values,
              errors,
              isSubmitting,
            }) => (
              <View>
                <IconBadge name="account-plus-outline" />
                <Text style={styles.title}>Aramıza Katılın</Text>
                <Text style={styles.subtitle}>
                  Peticim ailesine katılarak bir cana yuva olun veya ilan
                  oluşturun.
                </Text>

                <View style={styles.form}>
                  <View style={styles.row}>
                    <Input
                      variant="pill"
                      label="İsim"
                      customStyles={{ outerContainer: styles.rowItem }}
                      leftIcon="account-outline"
                      placeholder="Adınız"
                      autoCapitalize="words"
                      value={values.name}
                      onChangeText={handleChange('name')}
                      onBlur={handleBlur('name')}
                      error={isSubmitted ? errors.name : ''}
                    />
                    <Input
                      variant="pill"
                      label="Soyisim"
                      customStyles={{ outerContainer: styles.rowItem }}
                      leftIcon="account-details-outline"
                      placeholder="Soyadınız"
                      autoCapitalize="words"
                      value={values.surname}
                      onChangeText={handleChange('surname')}
                      onBlur={handleBlur('surname')}
                      error={isSubmitted ? errors.surname : ''}
                    />
                  </View>
                  <Input
                    variant="pill"
                    label="E-posta Adresi"
                    leftIcon="email-outline"
                    autoCapitalize="none"
                    placeholder="ornek@email.com"
                    keyboardType="email-address"
                    value={values.email}
                    onChangeText={handleChange('email')}
                    onBlur={handleBlur('email')}
                    error={isSubmitted ? errors.email : ''}
                  />
                  <Input
                    variant="pill"
                    label="Şifre Belirleyin"
                    leftIcon="lock-outline"
                    placeholder="En az 6 karakter"
                    autoCapitalize="none"
                    secureContent
                    maxLength={12}
                    value={values.password}
                    onChangeText={handleChange('password')}
                    onBlur={handleBlur('password')}
                    error={isSubmitted ? errors.password : ''}
                  />
                </View>

                <View style={styles.terms}>
                  <Checkbox
                    variant="large"
                    checked={accepted}
                    onCheckChange={setAccepted}
                    label={
                      <Text style={styles.termsText}>
                        <Text
                          style={styles.termsLink}
                          onPress={() => openLegal('terms')}
                        >
                          Kullanım Koşulları
                        </Text>{' '}
                        ve{' '}
                        <Text
                          style={styles.termsLink}
                          onPress={() => openLegal('privacy')}
                        >
                          Gizlilik Politikası
                        </Text>
                        'nı okudum ve kabul ediyorum.
                      </Text>
                    }
                  />
                </View>

                <Button
                  label="Kayıt Ol"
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
              text="Zaten bir hesabın var mı?"
              linkLabel="Giriş Yap"
              onPress={() => navigation.goBack()}
            />
          </View>
        </KeyboardAwareScrollView>
      </KeyboardAvoidingScreen>
      <LegalModal
        visible={legalVisible}
        type={legalType}
        onClose={() => setLegalVisible(false)}
      />
    </View>
  );
};

export default Register;
