import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { Icon } from '@components';
import colors from '@utils/colors';
import type { ListingItem } from 'types/listing';
import type { User } from 'types/user';
import HealthCard from '../HealthCard';
import styles from '../../AdoptionDetails.style';

type InfoSheetProps = {
  listing: ListingItem;
  owner: User | null;
  isOwner: boolean;
  onOpenMap: () => void;
  onOpenOwner: () => void;
  onReport: () => void;
};

const SectionHeader = ({ icon, title }: { icon: string; title: string }) => (
  <View style={styles.sectionHeader}>
    <Icon name={icon} size={22} color={colors.primaryStrong} />
    <Text style={styles.sectionTitle}>{title}</Text>
  </View>
);

/** Fotoğrafın altındaki beyaz sayfa: açıklama, konum, sağlık, ilan sahibi ve raporlama bandı. */
const InfoSheet = ({
  listing,
  owner,
  isOwner,
  onOpenMap,
  onOpenOwner,
  onReport,
}: InfoSheetProps) => {
  const { address } = listing;
  const hasSterilized = typeof listing.sterilized === 'boolean';
  const hasVaccinated = typeof listing.vaccinated === 'boolean';
  const ownerName = `${owner?.name ?? ''} ${owner?.surname ?? ''}`.trim();
  const resolvedLabel = listing.listingType === 'lost' ? 'Bulundu' : 'Sahiplendirildi';

  return (
    <View style={styles.sheet}>
      <View style={styles.grabber} />

      {listing.status === 'resolved' && (
        <View style={styles.infoWrap}>
          <View style={styles.resolvedBanner}>
            <Icon name="check-decagram" size={20} color="#1D4ED8" />
            <Text style={styles.resolvedText}>
              Bu ilan sahibi tarafından "{resolvedLabel}" olarak işaretlendi.
            </Text>
          </View>
        </View>
      )}

      <SectionHeader icon="text-box-outline" title="Açıklama" />
      <View style={styles.card}>
        <Text style={styles.descriptionText}>{listing.description}</Text>
      </View>

      <View style={styles.infoWrap}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.locationCard}
          onPress={onOpenMap}
          accessibilityRole="button"
          accessibilityLabel="Konumu haritada aç"
        >
          <View style={styles.infoIcon}>
            <Icon name="map-marker-outline" size={20} color={colors.primaryStrong} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.infoBoxLabel}>KONUM</Text>
            <Text style={styles.infoBoxValue} numberOfLines={1}>
              {address.district ? `${address.district}, ${address.city}` : address.city}
            </Text>
          </View>
          <View style={styles.mapButton}>
            <Icon name="chevron-right" size={26} color={colors.primaryStrong} />
          </View>
        </TouchableOpacity>
        {(hasSterilized || hasVaccinated) && (
          <View style={styles.healthRow}>
            {hasSterilized && (
              <HealthCard
                icon="medical-bag"
                label="KISIRLIK"
                positive={!!listing.sterilized}
                tone="info"
              />
            )}
            {hasVaccinated && (
              <HealthCard icon="needle" label="AŞILI" positive={!!listing.vaccinated} />
            )}
          </View>
        )}
      </View>

      <SectionHeader icon="account-circle-outline" title="İlan Sahibi" />
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onOpenOwner}
        style={[styles.card, styles.ownerCard]}
      >
        <Image
          source={
            owner?.profilePicture?.url
              ? { uri: owner.profilePicture.url }
              : require('@assets/images/avatar_default.png')
          }
          style={styles.adsOwnerImage}
        />
        <Text style={styles.adsOwnerNameSurname} numberOfLines={1}>
          {ownerName}
        </Text>
        <Icon name="chevron-right" size={24} color={colors.iconMuted} />
      </TouchableOpacity>

      {!isOwner && (
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.reportBanner}
          onPress={onReport}
        >
          <View style={styles.reportBannerIcon}>
            <Icon name="flag-outline" type="ion" size={22} color={colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.reportBannerTitle}>Bu İlanda Bir Sorun mu Var?</Text>
            <Text style={styles.reportBannerSub}>
              Sahte ilan veya kural ihlalini bildirin
            </Text>
          </View>
          <Icon name="chevron-right" size={24} color={colors.white} />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default InfoSheet;
