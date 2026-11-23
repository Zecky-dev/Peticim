import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  wrapper: { width: '100%', paddingHorizontal: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 18,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(15, 23, 42, 0.08)',
    // Geniş, yumuşak gölge: kart içerikten "yüzer".
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 10,
  },
  iconTile: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1 },
  title: {
    fontFamily: 'Comfortaa-Bold',
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 0.1,
  },
  message: {
    fontFamily: 'Comfortaa-Medium',
    fontWeight: '500',
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textSecondary,
    marginTop: 2,
  },
  messageOnly: { marginTop: 0, color: colors.textPrimary },
});
