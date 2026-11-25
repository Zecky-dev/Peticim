import React, { useRef, useState } from 'react';
import { Text, View, TouchableOpacity } from 'react-native';
import styles from './AccountDetails.style';
import {
  Button,
  Icon,
  Input,
  KeyboardAvoidingScreen,
  KeyboardAwareScrollView,
  ScreenHeader,
  ScrollSection,
} from '@components';
import type { KeyboardAwareScrollViewHandle } from '@components/KeyboardAwareScrollView';
import { useAuth } from '@context/AuthContext';
import { Formik } from 'formik';
import { accountDetailsValidationSchema } from './validation';
import useLocation from '@hooks/useLocation';
import { useBottomInset } from '@hooks/useBottomInset';
import { useUpdateProfile } from './hooks/useUpdateProfile';
import type { AccountFormValues } from './types';
import colors from '@utils/colors';
import { formatPhone, phoneDigits } from '@utils/phone';

const EMPTY_ADDRESS = { formattedAddress: '', latitude: -1, longitude: -1 };

const AccountDetails = () => {
  const { userDetails } = useAuth();
  const { getLocationInfo } = useLocation();
  const bottomInset = useBottomInset(16);
  const updateProfile = useUpdateProfile();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const scrollRef = useRef<KeyboardAwareScrollViewHandle>(null);

  const initialValues: AccountFormValues = {
    name: userDetails?.name ?? '',
    surname: userDetails?.surname ?? '',
    phone: userDetails?.phone || '',
    bio: userDetails?.bio || '',
    address: userDetails?.address || EMPTY_ADDRESS,
  };

  const inputStyles = {
    inputContainer: styles.fieldContainer,
    input: styles.fieldInput,
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Hesap Detayları" />
      <Formik
        initialValues={initialValues}
        enableReinitialize
        validationSchema={accountDetailsValidationSchema}
        onSubmit={updateProfile}
      >
        {({
          handleChange,
          handleBlur,
          handleSubmit,
          values,
          errors,
          touched,
          setFieldValue,
        }) => (
          <KeyboardAvoidingScreen>
            <KeyboardAwareScrollView ref={scrollRef}
              style={{ flex: 1 }}
              keyboardShouldPersistTaps="handled"
              automaticallyAdjustKeyboardInsets
              keyboardDismissMode="interactive"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.content}
            >
              <ScrollSection style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardIcon}>
                    <Icon
                      name="account-outline"
                      size={22}
                      color={colors.primaryStrong}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>Kişisel Bilgiler</Text>
                    <Text style={styles.cardSub}>
                      İlanlarında görünen bilgilerin
                    </Text>
                  </View>
                </View>
                <View style={styles.row}>
                  <View style={styles.full}>
                    <Input
                      label="İsim"
                      defaultValue={values.name}
                      onChangeText={handleChange('name')}
                      onBlur={handleBlur('name')}
                      placeholder="İsim"
                      customStyles={{
                        ...inputStyles,
                        label: styles.fieldLabel,
                      }}
                      error={
                        touched.name && errors.name && isSubmitted
                          ? errors.name
                          : undefined
                      }
                    />
                  </View>
                  <View style={styles.full}>
                    <Input
                      label="Soyisim"
                      placeholder="Soyisim"
                      defaultValue={values.surname}
                      onChangeText={handleChange('surname')}
                      onBlur={handleBlur('surname')}
                      customStyles={{
                        ...inputStyles,
                        label: styles.fieldLabel,
                      }}
                      error={
                        touched.surname && errors.surname
                          ? errors.surname
                          : undefined
                      }
                    />
                  </View>
                </View>

                <Text style={styles.fieldLabelPlain}>Telefon Numarası</Text>
                <View style={styles.phoneField}>
                  <View style={styles.phonePrefix}>
                    <Text style={styles.flag}>🇹🇷</Text>
                    <Text style={styles.prefixText}>+90</Text>
                  </View>
                  <Input
                    maxLength={13}
                    keyboardType="number-pad"
                    placeholder="532 458 19 03"
                    value={formatPhone(values.phone)}
                    onChangeText={text =>
                      setFieldValue('phone', phoneDigits(text))
                    }
                    onBlur={handleBlur('phone')}
                    customStyles={{
                      outerContainer: { flex: 1 },
                      inputContainer: styles.phoneInputContainer,
                      input: styles.fieldInput,
                    }}
                    error={
                      touched.phone && errors.phone && isSubmitted
                        ? errors.phone
                        : undefined
                    }
                  />
                </View>
              </ScrollSection>

              <ScrollSection style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardIcon}>
                    <Icon
                      name="map-marker-outline"
                      size={22}
                      color={colors.primaryStrong}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>Konum</Text>
                    <Text style={styles.cardSub}>
                      İlan verirken kolay doldurulur
                    </Text>
                  </View>
                </View>
                {!!values.address.formattedAddress && (
                  <View style={styles.addressBox}>
                    <Icon
                      name="check-circle"
                      size={18}
                      color={colors.success}
                    />
                    <Text style={styles.addressText}>
                      {values.address.formattedAddress}
                    </Text>
                  </View>
                )}
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.locationButton}
                  onPress={async () => {
                    const addressObj = await getLocationInfo();
                    if (addressObj) {
                      setFieldValue('address', addressObj);
                    }
                  }}
                >
                  <Icon
                    name="crosshairs-gps"
                    size={22}
                    color={colors.primaryLight}
                  />
                  <Text style={styles.locationButtonText}>
                    {values.address.formattedAddress
                      ? 'Konumu Güncelle'
                      : 'Mevcut Konumumu Kullan'}
                  </Text>
                </TouchableOpacity>
              </ScrollSection>

              <ScrollSection style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardIcon}>
                    <Icon
                      name="text-account"
                      size={22}
                      color={colors.primaryStrong}
                    />
                  </View>
                  <Text style={[styles.cardTitle, { flex: 1 }]}>Hakkında</Text>
                  <View style={styles.countPill}>
                    <Text style={styles.countPillText}>
                      {values.bio.length}/120
                    </Text>
                  </View>
                </View>
                <Input
                  multiline
                  defaultValue={values.bio}
                  onChangeText={handleChange('bio')}
                  placeholder="Hayvanları çok severim...."
                  onBlur={handleBlur('bio')}
                  error={touched.bio && errors.bio ? errors.bio : undefined}
                  customStyles={{
                    inputContainer: styles.fieldContainer,
                    input: {
                      ...styles.fieldInput,
                      minHeight: 100,
                      textAlignVertical: 'top',
                    },
                  }}
                  maxLength={120}
                />
              </ScrollSection>
            </KeyboardAwareScrollView>

            <View
              style={[
                styles.footer,
                { paddingBottom: bottomInset },
              ]}
            >
              <Button
                label="Kaydet"
                shape="pill"
                backgroundColor={colors.primaryLight}
                icon={<Icon name="check" size={22} color={colors.white} />}
                onPress={() => {
                  setIsSubmitted(true);
                  handleSubmit();
                  // Doğrulama hatası varsa ilk hataya kaydır.
                  scrollRef.current?.scrollToFirstError();
                }}
              />
            </View>
          </KeyboardAvoidingScreen>
        )}
      </Formik>
    </View>
  );
};

export default AccountDetails;
