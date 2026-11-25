import { useTopInset } from '@hooks/useTopInset';
import React, { useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Circle, Marker } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useLoading } from '@context/LoadingContext';
import { Button, Icon } from '@components';
import colors from '@utils/colors';
import type { ListingItem } from 'types/listing';
import type { AppNavigation } from 'types/navigation';
import NearListingCard from './components/NearListingCard';
import { NEARBY_RADIUS_KM, useNearbyListings } from './hooks/useNearbyListings';
import styles from './NearAdoptions.style';

const NearAdoptions = () => {
  const [selected, setSelected] = useState<ListingItem | null>(null);
  const [mode, setMode] = useState<'map' | 'list'>('map');
  const { coordinates, nearbyListings, locate } = useNearbyListings();
  const { isLoading } = useLoading();
  const insets = useSafeAreaInsets();
  const topInset = useTopInset();
  const navigation = useNavigation<AppNavigation>();

  const openDetails = (data: ListingItem) =>
    navigation.navigate('AdoptionDetails', { data });

  if (isLoading) return null;

  if (!coordinates) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: topInset }]}>
        <View style={styles.permissionCircle}>
          <Icon
            name="map-marker-off-outline"
            size={38}
            color={colors.primaryStrong}
          />
        </View>
        <Text style={styles.permissionTitle}>Konum alınamadı</Text>
        <Text style={styles.locationPermissionText}>
          Yakınındaki ilanları görmek için uygulama ayarlarından konum iznini
          açman gerekiyor.
        </Text>
        <Button
          label="Tekrar Dene"
          shape="pill"
          backgroundColor={colors.primaryLight}
          additionalStyles={{ container: styles.retryButton }}
          icon={<Icon name="refresh" size={20} color={colors.white} />}
          onPress={locate}
        />
      </View>
    );
  }

  const countText =
    nearbyListings.length === 0
      ? 'Yakınında ilan bulunmuyor'
      : `Yakınında ${nearbyListings.length} ilan bulunuyor`;

  return (
    <View style={styles.container}>
      <MapView
        style={StyleSheet.absoluteFill}
        region={{
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        }}
        toolbarEnabled={false}
        showsUserLocation
        onPress={e => {
          // iOS'ta pine dokunmak haritanın onPress'ini de tetikleyebilir; onu yok say.
          if (e.nativeEvent.action !== 'marker-press') setSelected(null);
        }}
      >
        <Circle
          center={coordinates}
          radius={NEARBY_RADIUS_KM * 1000}
          strokeWidth={2}
          strokeColor="#FFFFFF"
          fillColor="rgba(121, 22, 218, 0.2)"
        />
        {nearbyListings.map(l => (
          <Marker
            key={l.id}
            coordinate={{
              latitude: l.address.latitude,
              longitude: l.address.longitude,
            }}
            onPress={e => {
              e.stopPropagation();
              setSelected(l);
            }}
          >
            <View
              style={[styles.pin, selected?.id === l.id && styles.pinSelected]}
            >
              <Icon
                name="paw"
                size={selected?.id === l.id ? 22 : 18}
                color={colors.white}
              />
            </View>
          </Marker>
        ))}
      </MapView>

      {mode === 'map' && (
        <View style={[styles.countPill, { top: topInset + 64 }]}>
          <Icon name="paw" size={14} color={colors.primaryStrong} />
          <Text style={styles.countText}>{countText}</Text>
        </View>
      )}

      {mode === 'map' && !!selected && (
        <NearListingCard
          item={selected}
          floating
          bottomInset={insets.bottom}
          onPress={openDetails}
        />
      )}

      {mode === 'list' && (
        <View style={styles.listOverlay}>
          <FlatList
            data={nearbyListings}
            keyExtractor={l => l.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listContent,
              { paddingTop: topInset + 72 },
            ]}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            ListHeaderComponent={
              <Text style={styles.listCount}>{countText}</Text>
            }
            ListEmptyComponent={
              <Text style={styles.listEmpty}>
                {NEARBY_RADIUS_KM} km çevrende henüz ilan bulunmuyor.
              </Text>
            }
            renderItem={({ item }) => (
              <NearListingCard item={item} onPress={openDetails} />
            )}
          />
        </View>
      )}

      <View style={[styles.modeToggle, { top: topInset + 12 }]}>
        {(['map', 'list'] as const).map(m => (
          <TouchableOpacity
            key={m}
            activeOpacity={0.8}
            onPress={() => {
              setMode(m);
              setSelected(null);
            }}
            style={[styles.modeOption, mode === m && styles.modeOptionActive]}
          >
            <Icon
              name={m === 'map' ? 'map-outline' : 'format-list-bulleted'}
              size={17}
              color={mode === m ? colors.white : colors.iconMuted}
            />
            <Text
              style={[styles.modeText, mode === m && styles.modeTextActive]}
            >
              {m === 'map' ? 'Harita' : 'Liste'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default NearAdoptions;
