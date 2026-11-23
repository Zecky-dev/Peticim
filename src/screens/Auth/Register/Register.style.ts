import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenBackground },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 32,
  },
  title: {
    fontFamily: 'Comfortaa-Bold',
    fontSize: 30,
    color: colors.textPrimary,
    marginTop: 24,
  },
  subtitle: {
    fontFamily: 'Comfortaa-Medium',
    fontSize: 14,
    lineHeight: 23,
    color: colors.textSecondary,
    marginTop: 10,
  },
  form: { gap: 16, marginTop: 24 },
  row: { flexDirection: 'row', gap: 12 },
  rowItem: { flex: 1 },
  terms: { marginTop: 22, marginBottom: 22 },
  termsText: {
    fontFamily: 'Comfortaa-Medium',
    fontSize: 13,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  termsLink: { fontFamily: 'Comfortaa-Bold', color: colors.primaryStrong },
  footer: { flex: 1, justifyContent: 'flex-end', paddingTop: 36 },
});
