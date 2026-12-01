import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenBackground },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    minHeight: 48,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandIcon: { width: 32, height: 32, borderRadius: 8 },
  brandText: { fontFamily: 'Comfortaa-Bold', fontWeight: '700', fontSize: 18, color: colors.textPrimary },
  skip: { paddingVertical: 8, paddingLeft: 12 },
  skipText: { fontFamily: 'Comfortaa-Bold', fontWeight: '700', fontSize: 14, color: colors.iconMuted },
  middle: { flex: 1, justifyContent: 'center' },
  list: { flexGrow: 0 },
  footer: { paddingHorizontal: 24, paddingTop: 12, gap: 12 },
  cta: { height: 56, borderRadius: 18 },
  secondary: { alignItems: 'center', justifyContent: 'center', height: 40 },
  secondaryText: { fontFamily: 'Comfortaa-Bold', fontWeight: '700', fontSize: 14, color: colors.iconMuted },
});
