import React from 'react';
import { Switch, Text, TouchableOpacity, View } from 'react-native';
import {
  Icon,
  Input,
  ErrorAnchor,
  ScrollSection,
} from '@components';
import { useAuth } from '@context/AuthContext';
import colors from '@utils/colors';
import { formatPhone, phoneDigits } from '@utils/phone';
import TipsCard from '../TipsCard';
import type { StepProps } from '../../types';
import styles from '../../AddAdoption.style';

const CONTACT_TIPS = [
  {
    icon: 'phone-outline',
    text: 'İlgilenenler ilan sayfasındaki "Hemen Ara" ile sizi arayabilir.',
  },
  { icon: 'whatsapp', text: 'WhatsApp açıksa size doğrudan mesaj atabilirler.' },
  {
    icon: 'shield-account-outline',
    text: 'Numara ekranda yazı olarak gösterilmez, yalnızca arama ve WhatsApp düğmeleri kullanır.',
  },
];

/** 6. adım: telefon numarası ve WhatsApp tercihi. */
const ContactStep = ({ form, error }: StepProps) => {
  const { userDetails } = useAuth();

  const fillFromProfile = () => {
    if (userDetails?.phone) form.setFieldValue('phone', userDetails.phone);
    if (userDetails?.address) form.setFieldValue('address', userDetails.address);
  };

  return (
    <>
      <ScrollSection style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIcon}>
            <Icon name="phone-outline" size={22} color={colors.primaryStrong} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>İletişim Bilgileri</Text>
            <Text style={styles.cardSub}>
              {form.values.listingType === 'lost'
                ? 'Bulunduğunda sizinle hızlıca iletişime geçilsin'
                : 'Sahiplendirme sürecinde hızlı erişim için'}
            </Text>
          </View>
        </View>

        {!!userDetails?.phone && (
          <TouchableOpacity
            style={styles.autoFill}
            activeOpacity={0.8}
            onPress={fillFromProfile}
          >
            <Icon name="account-check-outline" size={20} color={colors.primaryStrong} />
            <Text style={styles.autoFillText}>Kayıtlı bilgilerimi kullan</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.fieldLabel}>
          Telefon Numarası <Text style={styles.required}>*</Text>
        </Text>
        <View style={styles.phoneField}>
          <View style={styles.phonePrefix}>
            <Text style={styles.flag}>🇹🇷</Text>
            <Text style={styles.prefixText}>+90</Text>
          </View>
          <Input
            placeholder="532 458 19 03"
            keyboardType="number-pad"
            maxLength={13}
            value={formatPhone(form.values.phone)}
            onChangeText={text => form.setFieldValue('phone', phoneDigits(text))}
            onBlur={() => form.setFieldTouched('phone')}
            customStyles={{
              outerContainer: { flex: 1 },
              inputContainer: styles.phoneInputContainer,
              input: styles.fieldInput,
            }}
          />
        </View>
        {!!error('phone') && <ErrorAnchor><Text style={styles.errorText}>{error('phone')}</Text></ErrorAnchor>}

        <View style={styles.whatsappRow}>
          <View style={styles.whatsappIcon}>
            <Icon name="whatsapp" size={22} color="#0F7A3A" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.whatsappTitle}>WhatsApp ile İletişim</Text>
            <Text style={styles.cardSub}>Adaylar doğrudan mesaj atabilir</Text>
          </View>
          <Switch
            value={form.values.whatsappEnabled}
            onValueChange={value => {
              form.setFieldValue('whatsappEnabled', value);
            }}
            trackColor={{ true: colors.success, false: colors.border }}
            thumbColor={colors.white}
          />
        </View>
      </ScrollSection>
      <TipsCard title="Numaranız Nasıl Kullanılır?" tips={CONTACT_TIPS} />
    </>
  );
};

export default ContactStep;
