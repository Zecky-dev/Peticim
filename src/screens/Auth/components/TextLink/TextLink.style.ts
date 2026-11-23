import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  text: {
    fontFamily: 'Comfortaa-Medium',
    fontSize: 14,
    color: colors.textSecondary,
  },
  linkRow: { flexDirection: 'row', alignItems: 'center' },
  link: {
    fontFamily: 'Comfortaa-Bold',
    fontSize: 15,
    color: colors.primaryStrong,
  },
});
