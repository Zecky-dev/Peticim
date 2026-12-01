import React, { useState } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import moment from 'moment';
import 'moment/locale/tr';
import { useNavigation } from '@react-navigation/native';
import type { AppNavigation } from 'types/navigation';
import { useLoading } from '@context/LoadingContext';
import { deleteListing, setListingResolved } from '@services/listingService';
import { useQueryClient } from '@tanstack/react-query';
import { invalidateListings } from '@hooks/useListings';
import { showToast } from '@config/toastConfig';
import { useAuth } from '@context/AuthContext';
import { ConfirmSheet, FittedImage, Icon } from '@components';
import { ListingItem } from 'types/listing';
import { maybeRequestReview } from '@utils/appReview';
import colors from '@utils/colors';
import styles from './ListItem.style';

type ListingItemProps = {
  item: ListingItem;
  onDeleted: (id: string) => void;
};

const STATUS = {
  approved: { label: 'Yayında', icon: 'check-circle-outline', color: '#047857', bg: '#E8FAF0' },
  pending: { label: 'Onay Bekliyor', icon: 'clock-outline', color: '#B54708', bg: '#FFF3E6' },
  rejected: { label: 'Reddedildi', icon: 'close-circle-outline', color: '#B42318', bg: '#FDECEA' },
  // Etiket ilan türüne göre ayrıca belirlenir (Sahiplendirildi / Bulundu).
  resolved: { label: 'Tamamlandı', icon: 'check-decagram', color: '#1D4ED8', bg: '#E6F2FD' },
} as const;

/** "İlanlarım" listesindeki tek ilan kartı: durum, bilgiler, uyarı kutusu ve silme. */
const ListItem = ({ item, onDeleted }: ListingItemProps) => {
  const navigation = useNavigation<AppNavigation>();
  const { showLoading, hideLoading } = useLoading();
  const { user } = useAuth();
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [resolveVisible, setResolveVisible] = useState(false);
  const queryClient = useQueryClient();
  const isLost = item.listingType === 'lost';
  const resolvedLabel = isLost ? 'Bulundu' : 'Sahiplendirildi';

  const base = STATUS[item.status] ?? STATUS.pending;
  const status =
    item.status === 'resolved' ? { ...base, label: resolvedLabel } : base;
  const dateText = item.createdAt?.toDate
    ? moment(item.createdAt.toDate()).format('D MMMM YYYY')
    : '';

  // Sahiplendirildi / Bulundu işaretle ya da yeniden yayına al.
  const handleResolve = async (resolved: boolean) => {
    setResolveVisible(false);
    try {
      showLoading();
      const ok = await setListingResolved(item.id, resolved);
      if (ok) {
        await invalidateListings(queryClient);
        showToast({
          type: 'success',
          text1: resolved ? `${resolvedLabel} olarak işaretlendi` : 'İlan yeniden yayında',
          text2: resolved
            ? 'İlan artık herkese açık listelerde görünmeyecek.'
            : 'İlan tekrar herkese açık listelerde görünüyor.',
        });
        // Başarılı sahiplendirme/bulunma: değerlendirme iste (yükleniyor göstergesi kapandıktan sonra).
        if (resolved) setTimeout(() => maybeRequestReview('listing_resolved'), 1800);
      }
    } finally {
      hideLoading();
    }
  };

  const handleDelete = async () => {
    setConfirmVisible(false);
    try {
      showLoading();
      const deleted = await deleteListing(item.id, user?.uid);
      if (deleted) onDeleted(item.id);
    } finally {
      hideLoading();
    }
  };

  return (
    <View style={styles.card}>
      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.row}
        onPress={() => navigation.navigate('AdoptionDetails', { data: item })}
      >
        {item.images?.length > 0 ? (
          <View style={styles.photo}>
            <FittedImage uri={item.images[0].url} />
          </View>
        ) : (
          <View style={[styles.photo, { alignItems: 'center', justifyContent: 'center' }]}>
            <Icon name="image-outline" size={28} color={colors.white} />
          </View>
        )}
        <View style={styles.info}>
          <View style={styles.topLine}>
            <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
              <Icon name={status.icon} size={13} color={status.color} />
              <Text style={[styles.statusText, { color: status.color }]}>
                {status.label}
              </Text>
            </View>
            {item.status === 'approved' && (
              <View style={styles.views}>
                <Icon name="eye-outline" size={16} color={colors.primaryStrong} />
                <Text style={styles.viewsText}>{item.views ?? 0}</Text>
              </View>
            )}
          </View>
          <Text style={styles.title} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {item.animalType} · {item.animalBreed}
          </Text>
          <View style={styles.meta}>
            <Icon name="calendar-blank-outline" size={14} color={colors.iconMuted} />
            <Text style={styles.metaText} numberOfLines={1}>
              {dateText}
              {item.address?.city ? ` · ${item.address.city}` : ''}
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      {item.status === 'pending' && (
        <View style={[styles.notice, { backgroundColor: '#FFFAEB', borderColor: '#FEDF89' }]}>
          <Icon name="information-outline" size={20} color="#B54708" />
          <Text style={[styles.noticeText, { color: '#93370D', flex: 1 }]}>
            İlanınız moderatörlerimiz tarafından inceleniyor. En geç 24 saat
            içinde sonuçlanacaktır.
          </Text>
        </View>
      )}
      {item.status === 'rejected' && (
        <View style={[styles.notice, { backgroundColor: '#FEF3F2', borderColor: '#FECDCA' }]}>
          <Icon name="alert-circle-outline" size={20} color="#B42318" />
          <View style={{ flex: 1 }}>
            <Text style={[styles.noticeTitle, { color: '#B42318' }]}>
              Ret Nedeni
            </Text>
            {!!item.rejectionReason && (
              <Text style={[styles.noticeText, { color: '#912018' }]}>
                {item.rejectionReason}
              </Text>
            )}
          </View>
        </View>
      )}

      <View style={styles.actions}>
        {item.status === 'approved' && (
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.resolveButton}
            onPress={() => setResolveVisible(true)}
          >
            <Icon name="check-decagram-outline" size={16} color="#1D4ED8" />
            <Text style={styles.resolveText}>{resolvedLabel} olarak işaretle</Text>
          </TouchableOpacity>
        )}
        {item.status === 'resolved' && (
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.resolveButton}
            onPress={() => handleResolve(false)}
          >
            <Icon name="undo-variant" size={16} color="#1D4ED8" />
            <Text style={styles.resolveText}>Yeniden yayına al</Text>
          </TouchableOpacity>
        )}
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.deleteButton}
        onPress={() => setConfirmVisible(true)}
      >
        <Icon name="trash-can-outline" size={16} color="#B42318" />
        <Text style={styles.deleteText}>İlanı Sil</Text>
      </TouchableOpacity>
      </View>

      <ConfirmSheet
        visible={resolveVisible}
        onClose={() => setResolveVisible(false)}
        onConfirm={() => handleResolve(true)}
        icon="check-decagram-outline"
        title={`${resolvedLabel} Olarak İşaretle?`}
        message={
          isLost
            ? 'Bulunduğuna sevindik! İlan herkese açık listelerden kalkar; istersen "İlanlarım"dan yeniden yayına alabilirsin.'
            : 'Yeni yuvasına kavuştuğuna sevindik! İlan herkese açık listelerden kalkar; istersen "İlanlarım"dan yeniden yayına alabilirsin.'
        }
        confirmLabel={resolvedLabel}
        confirmIcon="check"
        tone="success"
      />

      <ConfirmSheet
        visible={confirmVisible}
        onClose={() => setConfirmVisible(false)}
        onConfirm={handleDelete}
        icon="trash-can-outline"
        title="İlanı Silmek İstiyor Musun?"
        message="Bu ilan kalıcı olarak silinir ve geri alınamaz."
        confirmLabel="Sil"
        confirmIcon="trash-can-outline"
      />
    </View>
  );
};

export default ListItem;
