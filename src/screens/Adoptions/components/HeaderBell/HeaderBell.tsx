import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from '@components/Icon';
import colors from '@utils/colors';
import { useUnreadNotificationCount } from '@utils/notificationStore';

type HeaderBellProps = { onPress: () => void };

/** Üst başlığın sağındaki bildirim düğmesi; okunmamış bildirim sayısını rozetle gösterir. */
const HeaderBell = ({ onPress }: HeaderBellProps) => {
  const unread = useUnreadNotificationCount();
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={styles.button}
      accessibilityLabel={
        unread > 0 ? `Bildirimler, ${unread} yeni` : 'Bildirimler'
      }
    >
      <Icon name="bell-outline" size={21} color={colors.primaryStrong} />
      {unread > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{unread > 9 ? '9+' : unread}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    backgroundColor: colors.error,
    borderWidth: 2,
    borderColor: colors.screenBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: colors.white,
    fontFamily: 'Comfortaa-Bold',
    fontWeight: '700',
    fontSize: 10,
    lineHeight: 12,
  },
});

export default HeaderBell;
