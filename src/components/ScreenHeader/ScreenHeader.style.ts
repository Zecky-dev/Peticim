import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  title: {
    fontFamily: 'Comfortaa-Bold',
    fontWeight: '700',
    fontSize: 18,
    color: colors.textPrimary,
  },
  spacer: { width: 32, height: 32 },
});
