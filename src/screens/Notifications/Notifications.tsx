import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Icon, ScreenHeader } from '@components';
import {
  StoredNotification,
  getStoredNotifications,
  markNotificationsSeen,
  removeStoredNotification,
} from '@utils/notificationStore';
import colors from '@utils/colors';

// Bildirim türüne göre ikon ve renk.
const KINDS: Record<string, { icon: string; color: string; soft: string }> = {
  listing_approved: { icon: 'check-circle-outline', color: '#059669', soft: '#E8FAF0' },
  listing_rejected: { icon: 'close-circle-outline', color: '#DC2626', soft: '#FDECEA' },
  default: { icon: 'paw', color: colors.info, soft: colors.infoSoft },
};

/** Cihaza gelen bildirimlerin listesi; her biri çarpıdan kaldırılabilir. */
const Notifications = () => {
  const [items, setItems] = useState<StoredNotification[]>([]);

  useFocusEffect(
    useCallback(() => {
      getStoredNotifications().then(setItems);
      markNotificationsSeen();
    }, []),
  );

  const remove = async (id: string) => {
    setItems(prev => prev.filter(n => n.id !== id));
    await removeStoredNotification(id);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Bildirimler" />
      <FlatList
        data={items}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={items.length ? styles.list : styles.empty}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={
          <View style={styles.emptyBody}>
            <View style={styles.emptyCircle}>
              <Icon name="bell-outline" size={40} color={colors.primaryStrong} />
            </View>
            <Text style={styles.emptyTitle}>Henüz bildirimin yok</Text>
            <Text style={styles.emptySub}>
              İlanlarınla ilgili gelişmeler burada görünecek.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const kind = KINDS[item.type ?? ''] ?? KINDS.default;
          return (
            <View style={styles.card}>
              <View style={[styles.iconTile, { backgroundColor: kind.soft }]}>
                <Icon name={kind.icon} size={24} color={kind.color} />
              </View>
              <View style={styles.texts}>
                <Text style={styles.title}>{item.title}</Text>
                {!!item.body && <Text style={styles.body}>{item.body}</Text>}
              </View>
              <TouchableOpacity hitSlop={8} onPress={() => remove(item.id)} style={styles.dismiss}>
                <Icon name="close" size={16} color={colors.iconMuted} />
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenBackground },
  list: { padding: 16, paddingTop: 12 },
  empty: { flexGrow: 1 },
  emptyBody: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 10 },
  emptyCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTitle: { fontFamily: 'Comfortaa-Bold', fontWeight: '700', fontSize: 18, color: colors.textPrimary },
  emptySub: {
    fontFamily: 'Comfortaa-Medium',
    fontWeight: '500',
    fontSize: 13,
    textAlign: 'center',
    color: colors.textSecondary,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    paddingRight: 40,
  },
  iconTile: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: 4 },
  title: { fontFamily: 'Comfortaa-Bold', fontWeight: '700', fontSize: 14, color: colors.textPrimary },
  body: { fontFamily: 'Comfortaa-Medium', fontWeight: '500', fontSize: 12, lineHeight: 18, color: colors.textSecondary },
  dismiss: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.inputBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Notifications;
