import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenBackground, paddingHorizontal: 16 },
  title: {
    fontFamily: 'Comfortaa-Bold',
    fontWeight: '700',
    fontSize: 20,
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 14,
  },
  separator: { height: 16 },
  content: { paddingBottom: 120 },
  empty: { flexGrow: 1 },
  notFoundAnimation: { width: 160, height: 160 },
});
