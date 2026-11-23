import React from 'react';
import { ScrollView, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OptionSheet } from '@components';
import type { AppNavigation, AppStackParamList } from 'types/navigation';
import ActionBar from './components/ActionBar';
import HeroGallery from './components/HeroGallery';
import InfoSheet from './components/InfoSheet';
import ReportModal from './components/ReportModal';
import { useListingActions } from './hooks/useListingActions';
import { useOwnerDetails } from './hooks/useOwnerDetails';
import { useReportListing } from './hooks/useReportListing';
import { useStatusBarStyle } from './hooks/useStatusBarStyle';
import styles from './AdoptionDetails.style';

const AdoptionDetails = () => {
  const { data: listing } =
    useRoute<RouteProp<AppStackParamList, 'AdoptionDetails'>>().params;
  const navigation = useNavigation<AppNavigation>();
  const insets = useSafeAreaInsets();
  useStatusBarStyle('light');

  const owner = useOwnerDetails(listing.userId);
  const actions = useListingActions(listing, owner);
  const report = useReportListing(listing.id);

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
      >
        <HeroGallery
          listing={listing}
          isOwner={actions.isOwner}
          isFavorited={actions.isFavorited}
          onReport={report.open}
          onToggleFavorite={actions.toggleFavoriteListing}
        />
        <InfoSheet
          listing={listing}
          owner={owner}
          isOwner={actions.isOwner}
          onOpenMap={actions.openMap}
          onOpenOwner={() =>
            navigation.navigate('AdoptionOwnerProfile', { ownerData: owner })
          }
          onReport={report.open}
        />
      </ScrollView>

      <ActionBar
        isOwner={actions.isOwner}
        whatsappEnabled={listing.whatsappEnabled !== false}
        onDelete={actions.confirmDelete}
        onCall={actions.callOwner}
        onWhatsapp={actions.messageOnWhatsapp}
      />

      <OptionSheet
        visible={actions.mapSheetVisible}
        onClose={actions.closeMapSheet}
        title="Haritada Aç"
        icon="map-marker-radius-outline"
        options={[
          {
            key: 'apple',
            icon: 'apple',
            label: 'Apple Haritalar',
            sub: "Konumu Apple Haritalar'da aç",
            onPress: () => actions.openMapWith('apple'),
          },
          {
            key: 'google',
            icon: 'google-maps',
            label: 'Google Haritalar',
            sub: "Konumu Google Haritalar'da aç",
            onPress: () => actions.openMapWith('google'),
          },
        ]}
      />

      <ReportModal state={report} />
    </View>
  );
};

export default AdoptionDetails;
