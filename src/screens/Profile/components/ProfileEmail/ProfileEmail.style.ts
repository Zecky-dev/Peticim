import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  email: {
    color: colors.textSecondary,
    fontFamily: 'Comfortaa-Medium',
    fontWeight: '500',
    fontSize: 13,
    flexShrink: 1,
    textAlign: 'center',
  },
  hiddenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 24,
  },
});
