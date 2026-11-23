import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 38, height: 38, borderRadius: 12 },
  title: {
    color: colors.textPrimary,
    fontFamily: 'Comfortaa-Bold',
    fontWeight: '800',
    fontSize: 19,
    letterSpacing: -0.3,
    lineHeight: 22,
  },
  tagline: {
    color: colors.iconMuted,
    fontFamily: 'Comfortaa-Medium',
    fontWeight: '500',
    fontSize: 10.5,
  },
});
