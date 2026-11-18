import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Formik } from 'formik';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { showToast } from '@config/toastConfig';
import { registerValidationSchema } from '@utils/validationSchemas';
import { generateFirebaseErrorMessage } from '@firebase/helpers/generateFirebaseErrorMessage';
import { useAuth } from '@context/AuthContext';
import {
  Button,
  Checkbox,
  Icon,
  IconBadge,
  Input,
  LegalModal,
  ScreenHeader,
  TextLink,
} from '@components';
import { LegalDocType } from '@components/LegalModal';
import colors from '@utils/colors';
import styles from './Register.style';

const Register = () => {
  const { register } = useAuth();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [legalVisible, setLegalVisible] = useState(false);
  const [legalType, setLegalType] = useState<LegalDocType>('terms');
  const openLegal = (type: LegalDocType) => {
    setLegalType(type);
    setLegalVisible(true);
  };
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();

  const handleRegister = async (
    email: string,
    password: string,
    otherData: any,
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
      <ScreenHeader title="Kayıt Ol" />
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
              const otherData = {
                name: values.name,
                surname: values.surname,
                email: values.email,
                role: 'user',
                isBanned: false,
                privacyPolicyAccepted: true,
              };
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
        </ScrollView>
      </KeyboardAvoidingView>
      <LegalModal
        visible={legalVisible}
        type={legalType}
        onClose={() => setLegalVisible(false)}
      />
    </View>
  );
};

export default Register;
