import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

// Bu ekrana özgü renkler
const SCREEN_BACKGROUND = '#FAF7FF';
const PILL_BACKGROUND = '#F1E8FF';
const PILL_BORDER = '#E6D8FB';

export default StyleSheet.create({
  googleIcon: { width: 20, height: 20, resizeMode: 'contain' },
  container: { flex: 1, backgroundColor: SCREEN_BACKGROUND },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    alignItems: 'center',
  },
  logo: {
    width: 112,
    height: 112,
    borderRadius: 28,
    marginBottom: 20,
    overflow: 'hidden',
  },
  title: {
    fontFamily: 'Comfortaa-Bold',
    fontSize: 38,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: 'Comfortaa-Medium',
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: PILL_BACKGROUND,
    borderWidth: 1,
    borderColor: PILL_BORDER,
  },
  pillText: {
    fontFamily: 'Comfortaa-Bold',
    fontSize: 12,
    color: colors.primaryLight,
  },
  heading: {
    fontFamily: 'Comfortaa-Bold',
    fontSize: 20,
    color: colors.textPrimary,
    marginTop: 24,
  },
  headingSub: {
    fontFamily: 'Comfortaa-Medium',
    fontSize: 13,
    color: colors.iconMuted,
    marginTop: 4,
  },
  buttons: { width: '100%', gap: 14, marginTop: 20 },
  socialButton: {
    height: 54,
    padding: 0,
    borderRadius: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  socialButtonPlain: {
    height: 54,
    padding: 0,
    borderRadius: 16,
    gap: 10,
  },
  socialLabel: { fontSize: 15 },
  legal: {
    marginTop: 28,
    textAlign: 'center',
    fontFamily: 'Comfortaa-Medium',
    fontSize: 11,
    lineHeight: 17,
    color: colors.iconMuted,
    paddingHorizontal: 12,
  },
  legalLink: {
    color: colors.primaryLight,
    textDecorationLine: 'underline',
  },
});
