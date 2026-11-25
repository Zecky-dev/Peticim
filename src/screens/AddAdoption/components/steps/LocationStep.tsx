import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import {
  Alert,
  Icon,
  Picker,
  ScrollSection,
} from '@components';
import colors from '@utils/colors';
import TipsCard from '../TipsCard';
import type { useAddressPicker } from '../../hooks/useAddressPicker';
import type { StepProps } from '../../types';
import styles from '../../AddAdoption.style';

type LocationStepProps = StepProps & {
  picker: ReturnType<typeof useAddressPicker>;
};

const LOCATION_TIPS = [
  { icon: 'map-marker-outline', text: 'İlan sayfasında il ve ilçe olarak gösterilir.' },
  { icon: 'map-search-outline', text: 'Yakındaki ilanlar haritasında bu konuma pin düşer.' },
  { icon: 'crosshairs-gps', text: 'Konum izni verirseniz tek dokunuşla doldurabilirsiniz.' },
];

/** 7. adım: ilanın konumu (cihaz konumu ya da il/ilçe). */
const LocationStep = ({ form, picker }: LocationStepProps) => {
  const { address } = form.values;
  const addressError = form.touched.address && form.errors.address;

  return (
    <>
      <ScrollSection style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIcon}>
            <Icon name="map-marker-outline" size={22} color={colors.primaryStrong} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>İlan Konumu</Text>
            <Text style={styles.cardSub}>Patili dostun bulunduğu bölge</Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.locationButton}
          onPress={picker.fillFromCurrentLocation}
        >
          <Icon name="crosshairs-gps" size={22} color={colors.primaryLight} />
          <Text style={styles.locationButtonText}>Mevcut Konumumu Kullan</Text>
        </TouchableOpacity>

        <View style={styles.orRow}>
          <View style={styles.orLine} />
          <Text style={styles.orText}>veya il / ilçe seçin</Text>
          <View style={styles.orLine} />
        </View>

        <View style={styles.cityRow}>
          <View style={{ flex: 1 }}>
            <Picker
              variant="pill"
              items={picker.cities}
              label="İl"
              value={picker.selectedCity?.value ?? null}
              onSelect={picker.selectCity}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Picker
              variant="pill"
              items={picker.districts}
              label="İlçe"
              value={picker.selectedDistrict?.value ?? null}
              onSelect={picker.selectDistrict}
            />
          </View>
        </View>

        {!!address && (
          <View style={styles.selectedAddress}>
            <Icon name="check-circle" size={18} color={colors.success} />
            <Text style={styles.selectedAddressText} numberOfLines={2}>
              {address.formattedAddress}
            </Text>
          </View>
        )}
        {!!addressError && <Alert withIcon={false} message={String(addressError)} />}
      </ScrollSection>
      <TipsCard title="Konum Nerede Görünür?" tips={LOCATION_TIPS} />
    </>
  );
};

export default LocationStep;
