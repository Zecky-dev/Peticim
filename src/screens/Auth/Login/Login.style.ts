import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenBackground },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 32,
  },
  title: {
    fontFamily: 'Comfortaa-Bold',
    fontSize: 30,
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
  form: { gap: 20, marginTop: 28, marginBottom: 28 },
  forgot: { alignSelf: 'flex-end', marginTop: -6 },
  forgotText: {
    fontFamily: 'Comfortaa-Bold',
    fontSize: 14,
    color: colors.primaryStrong,
  },
  footer: { flex: 1, justifyContent: 'flex-end', paddingTop: 48 },
});
