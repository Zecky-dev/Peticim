import React, { useState } from 'react';
import { Image, Platform, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Icon, LegalModal } from '@components';
import { LegalDocType } from '@components/LegalModal';
import { useAuth } from '@context/AuthContext';
import { showToast } from '@config/toastConfig';
import colors from '@utils/colors';
import styles, { GOOGLE_RED } from './AuthMethodChoice.style';

const AuthMethodChoice = () => {
  const navigation =
    useNavigation<
      NativeStackNavigationProp<AuthStackParamList, 'AuthMethodChoice'>
    >();
  const { googleLogin } = useAuth();
  const [legalVisible, setLegalVisible] = useState(false);
  const [legalType, setLegalType] = useState<LegalDocType>('terms');

  const openLegal = (type: LegalDocType) => {
    setLegalType(type);
    setLegalVisible(true);
  };

  const handleApple = () => {
    // TODO: Apple Sign-In entegrasyonu (@invertase/react-native-apple-authentication)
    showToast({
      type: 'info',
      text1: 'Yakında',
      text2: 'Apple ile giriş çok yakında aktif olacak.',
    });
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
          <Button
            label="Google ile Devam Et"
            backgroundColor={colors.white}
            labelColor={colors.textPrimary}
            additionalStyles={{
              container: styles.socialButton,
              label: styles.socialLabel,
            }}
            icon={
              <Icon name="logo-google" type="ion" size={20} color={GOOGLE_RED} />
            }
            onPress={googleLogin}
          />

          {Platform.OS === 'ios' && (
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
              onPress={handleApple}
            />
          )}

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
