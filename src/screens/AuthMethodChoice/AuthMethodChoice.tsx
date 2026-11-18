import React, { useState } from 'react';
import { Image, Platform, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Icon, LegalModal } from '@components';
import { LegalDocType } from '@components/LegalModal';
import { useAuth } from '@context/AuthContext';
import { isAppleSignInSupported } from '@firebase/authService';
import colors from '@utils/colors';
import styles from './AuthMethodChoice.style';

const AuthMethodChoice = () => {
  const navigation =
    useNavigation<
      NativeStackNavigationProp<AuthStackParamList, 'AuthMethodChoice'>
    >();
  const { googleLogin, appleLogin } = useAuth();
  const [legalVisible, setLegalVisible] = useState(false);
  const [legalType, setLegalType] = useState<LegalDocType>('terms');

  const openLegal = (type: LegalDocType) => {
    setLegalType(type);
    setLegalVisible(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require('@assets/images/logo_icon.png')}
          style={styles.logo}
        />
        <Text style={styles.title}>Peticim</Text>
        <Text style={styles.subtitle}>Sıcak bir yuva, ömürlük bir dostluk</Text>

        <View style={styles.pill}>
          <Icon name="heart" type="ion" size={14} color={colors.primaryLight} />
          <Text style={styles.pillText}>Güvenli & Ücretsiz Sahiplendirme</Text>
        </View>

        <Text style={styles.heading}>Giriş Yap</Text>
        <Text style={styles.headingSub}>Devam etmek için hesabınızı bağlayın</Text>

        <View style={styles.buttons}>
          {Platform.OS === 'ios' && isAppleSignInSupported() && (
            <Button
              label="Apple ile Devam Et"
              backgroundColor={colors.textPrimary}
              additionalStyles={{
                container: styles.socialButtonPlain,
                label: styles.socialLabel,
              }}
              icon={
                <Icon name="logo-apple" type="ion" size={22} color={colors.white} />
              }
              onPress={appleLogin}
            />
          )}

          <Button
            label="Google ile Devam Et"
            backgroundColor={colors.white}
            labelColor={colors.textPrimary}
            additionalStyles={{
              container: styles.socialButton,
              label: styles.socialLabel,
            }}
            icon={
              <Image
                source={require('@assets/images/google_logo.png')}
                style={styles.googleIcon}
              />
            }
            onPress={googleLogin}
          />

          <Button
            label="E-posta ile Giriş Yap"
            backgroundColor={colors.primaryLight}
            additionalStyles={{
              container: styles.socialButtonPlain,
              label: styles.socialLabel,
            }}
            icon={
              <Icon
                name="email"
                type="material-community"
                size={22}
                color={colors.white}
              />
            }
            onPress={() => navigation.navigate('Login', {})}
          />
        </View>

        <Text style={styles.legal}>
          Devam ederek{' '}
          <Text style={styles.legalLink} onPress={() => openLegal('terms')}>
            Kullanım Koşulları
          </Text>{' '}
          ve{' '}
          <Text style={styles.legalLink} onPress={() => openLegal('privacy')}>
            Gizlilik Politikası
          </Text>
          'nı kabul etmiş olursunuz.
        </Text>
      </View>

      <LegalModal
        visible={legalVisible}
        type={legalType}
        onClose={() => setLegalVisible(false)}
      />
    </SafeAreaView>
  );
};

export default AuthMethodChoice;
