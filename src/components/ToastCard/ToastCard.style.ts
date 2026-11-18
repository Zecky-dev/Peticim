import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  wrapper: { width: '100%', paddingHorizontal: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 16,
    borderWidth: 1.5,
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1 },
  title: {
    fontFamily: 'Comfortaa-Bold',
    fontSize: 15,
    fontWeight: '800',
  },
  message: {
    fontFamily: 'Comfortaa-Medium',
    fontSize: 12,
    lineHeight: 18,
    color: colors.textPrimary,
    marginTop: 2,
  },
});
