import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { FittedImage, Icon } from '@components';
import colors from '@utils/colors';
import { formatPhone } from '@utils/phone';
import { STEP } from '../../constants';
import type { AdoptionFormValues } from '../../types';
import styles from './ListingPreview.style';

type ListingPreviewProps = {
  values: AdoptionFormValues;
  /** Verilen adıma dönüp bilgiyi düzenlemek için. */
  onEdit: (step: number) => void;
};

type RowProps = {
  icon: string;
  label: string;
  value: string;
  step: number;
  onEdit: (step: number) => void;
  tone?: 'good' | 'bad';
};

const Row = ({ icon, label, value, step, onEdit, tone }: RowProps) => (
  <View style={styles.row}>
    <View style={styles.rowIcon}>
      <Icon name={icon} size={20} color={colors.primaryStrong} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text
        style={[
          styles.rowValue,
          tone === 'good' && { color: '#0F7A3A' },
          tone === 'bad' && { color: '#B42318' },
        ]}
      >
        {value || '—'}
      </Text>
    </View>
    <TouchableOpacity hitSlop={8} onPress={() => onEdit(step)} style={styles.edit}>
      <Icon name="pencil-outline" size={16} color={colors.primaryStrong} />
    </TouchableOpacity>
  </View>
);

/** İlan yayınlanmadan önce girilen tüm bilgilerin özeti; her satırdan ilgili adıma dönülebilir. */
const ListingPreview = ({ values, onEdit }: ListingPreviewProps) => {
  const isMale = values.gender === 'male';
  const address = values.address?.formattedAddress ?? '';
  const showHealth =
    values.animalType === 'Kedi' || values.animalType === 'Köpek';

  return (
    <View style={styles.wrap}>
      <View style={styles.hero}>
        {values.photos[0] && <FittedImage uri={values.photos[0].uri ?? ''} />}
        <View style={styles.photoBadge}>
          <Icon name="image-multiple-outline" size={14} color={colors.white} />
          <Text style={styles.photoBadgeText}>{values.photos.length}</Text>
        </View>
        <TouchableOpacity style={styles.heroEdit} onPress={() => onEdit(STEP.PHOTOS)}>
          <Icon name="pencil-outline" size={16} color={colors.primaryStrong} />
          <Text style={styles.heroEditText}>Fotoğrafları Düzenle</Text>
        </TouchableOpacity>
      </View>

      {values.photos.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.thumbs}
        >
          {values.photos.map((p, i) => (
            <View key={p.uri ?? i} style={[styles.thumb, i === 0 && styles.thumbCover]}>
              <FittedImage uri={p.uri ?? ''} />
            </View>
          ))}
        </ScrollView>
      )}

      <View style={styles.card}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{values.title}</Text>
          {!!values.gender && (
            <View
              style={[
                styles.genderBadge,
                { backgroundColor: isMale ? colors.maleSoft : colors.femaleSoft },
              ]}
            >
              <Icon
                name={isMale ? 'gender-male' : 'gender-female'}
                size={16}
                color={isMale ? colors.male : colors.female}
              />
            </View>
          )}
        </View>
        <Text style={styles.subtitle}>
          {values.animalType} · {values.animalBreed}
        </Text>
        <TouchableOpacity onPress={() => onEdit(STEP.DETAILS)} style={styles.inlineEdit}>
          <Icon name="pencil-outline" size={14} color={colors.primaryStrong} />
          <Text style={styles.inlineEditText}>Başlığı düzenle</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Row icon={values.listingType === 'lost' ? 'magnify' : 'hand-heart'} label="İlan Türü" value={values.listingType === 'lost' ? 'Kayıp İlanı' : 'Sahiplendirme İlanı'} step={STEP.TYPE} onEdit={onEdit} />
        <Row icon="paw" label="Tür / Cins" value={`${values.animalType} · ${values.animalBreed}`} step={STEP.ANIMAL} onEdit={onEdit} />
        <Row icon={isMale ? 'gender-male' : 'gender-female'} label="Cinsiyet" value={values.gender ? (isMale ? 'Erkek' : 'Dişi') : ''} step={STEP.PROFILE} onEdit={onEdit} />
        {values.listingType !== 'lost' && (
          <Row icon="cake-variant-outline" label="Yaş" value={values.age ? `${values.age} yaşında` : ''} step={STEP.PROFILE} onEdit={onEdit} />
        )}
        {showHealth && values.listingType !== 'lost' && (
          <>
            <Row icon="needle" label="Aşılar" value={values.vaccinated ? 'Tam' : 'Tam değil'} tone={values.vaccinated ? 'good' : 'bad'} step={STEP.PROFILE} onEdit={onEdit} />
            <Row icon="medical-bag" label="Kısırlaştırma" value={values.sterilized ? 'Yapıldı' : 'Yapılmadı'} tone={values.sterilized ? 'good' : 'bad'} step={STEP.PROFILE} onEdit={onEdit} />
          </>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.rowHeader}>
          <Text style={styles.sectionTitle}>Açıklama</Text>
          <TouchableOpacity hitSlop={8} onPress={() => onEdit(STEP.DETAILS)} style={styles.edit}>
            <Icon name="pencil-outline" size={16} color={colors.primaryStrong} />
          </TouchableOpacity>
        </View>
        <Text style={styles.description}>{values.description}</Text>
      </View>

      <View style={styles.card}>
        <Row icon="phone-outline" label="Telefon" value={values.phone ? `+90 ${formatPhone(values.phone)}` : ''} step={STEP.CONTACT} onEdit={onEdit} />
        <Row icon="whatsapp" label="WhatsApp ile iletişim" value={values.whatsappEnabled ? 'Açık' : 'Kapalı'} step={STEP.CONTACT} onEdit={onEdit} />
        <Row icon="map-marker-outline" label="Konum" value={address} step={STEP.LOCATION} onEdit={onEdit} />
      </View>

      <View style={styles.notice}>
        <Icon name="information-outline" size={20} color={colors.info} />
        <Text style={styles.noticeText}>
          İlanınız yayınlanmadan önce moderatörlerimiz tarafından incelenecek.
          Onaylanınca listede görünür.
        </Text>
      </View>
    </View>
  );
};

export default ListingPreview;
