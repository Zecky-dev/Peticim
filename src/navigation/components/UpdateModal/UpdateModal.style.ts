import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'space-between',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  iconContainer: {
    marginBottom: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Comfortaa-Bold',
    fontSize: 28,
    fontWeight: '700',
    color: colors.black,
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontFamily: 'Comfortaa-Medium',
    fontSize: 16,
    color: colors.black_50,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  versionBox: {
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 24,
    width: '100%',
    borderWidth: 1,
    borderColor: colors.gray,
  },
  versionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  divider: {
    height: 1,
    backgroundColor: colors.gray,
    marginVertical: 8,
  },
  versionLabel: {
    fontFamily: 'Comfortaa-Medium',
    fontSize: 14,
    color: colors.black_50,
    fontWeight: '500',
  },
  versionValue: {
    fontFamily: 'Comfortaa-SemiBold',
    fontSize: 14,
    color: colors.black,
    fontWeight: '600',
  },
  infoBox: {
    flexDirection: 'row',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  infoBoxError: {
    backgroundColor: 'rgba(231, 76, 60, 0.1)',
    borderWidth: 1,
    borderColor: colors.error,
  },
  infoBoxInfo: {
    backgroundColor: 'rgba(121, 22, 218, 0.1)',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  infoText: {
    flex: 1,
    fontFamily: 'Comfortaa-Medium',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 12,
  },
  dismissButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dismissButtonText: {
    fontFamily: 'Comfortaa-SemiBold',
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  updateButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  updateButtonFullWidth: {
    width: '100%',
  },
  updateButtonText: {
    fontFamily: 'Comfortaa-SemiBold',
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
  },
});

export default styles;
