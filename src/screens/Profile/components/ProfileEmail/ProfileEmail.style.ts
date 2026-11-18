import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  email: {
    color: colors.black_50,
    fontFamily: 'Comfortaa-Bold',
    fontSize: 16,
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
