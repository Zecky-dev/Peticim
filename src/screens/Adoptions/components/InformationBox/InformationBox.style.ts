import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.infoSoft,
    borderWidth: 1,
    borderColor: `${colors.info}40`,
    padding: 10,
    borderRadius: 14,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.info,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1 },
  headerText: {
    color: '#0B5CAD',
    fontSize: 12,
    fontFamily: 'Comfortaa-Bold', fontWeight: '700',
  },
  text: {
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    fontFamily: 'Comfortaa-Medium', fontWeight: '500',
    marginTop: 2,
  },
  closeButton: { padding: 2 },
});
