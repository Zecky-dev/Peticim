import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenBackground },
  flex: { flex: 1 },
  body: { flex: 1, justifyContent: 'center', paddingHorizontal: 20 },
  title: {
    fontFamily: 'Comfortaa-Bold',
    fontSize: 26,
    color: colors.textPrimary,
    marginTop: 28,
  },
  subtitle: {
    fontFamily: 'Comfortaa-Medium',
    fontSize: 14,
    lineHeight: 23,
    color: colors.textSecondary,
    marginTop: 10,
  },
  form: { gap: 24, marginTop: 32 },
  footer: { paddingBottom: 48 },
});
