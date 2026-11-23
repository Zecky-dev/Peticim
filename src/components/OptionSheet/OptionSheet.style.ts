import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  list: { gap: 12, paddingBottom: 8 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 20,
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: 2 },
  label: {
    fontFamily: 'Comfortaa-Bold',
    fontWeight: '700',
    fontSize: 15,
    color: colors.textPrimary,
  },
  sub: {
    fontFamily: 'Comfortaa-Medium',
    fontWeight: '500',
    fontSize: 12,
    color: colors.textSecondary,
  },
});
