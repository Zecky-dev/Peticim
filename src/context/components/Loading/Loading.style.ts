import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  modalContainer: {
    margin: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 10,
  },
});
