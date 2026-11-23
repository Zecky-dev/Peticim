import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  tile: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
  },
  image: { flex: 1, justifyContent: 'flex-end' },
  labelBox: { paddingHorizontal: 8, paddingBottom: 6 },
  label: {
    fontFamily: 'Comfortaa-Bold',
    fontWeight: '700',
    fontSize: 12,
    color: colors.white,
  },
  sub: {
    fontFamily: 'Comfortaa-Medium',
    fontWeight: '500',
    fontSize: 10,
    color: 'rgba(255,255,255,0.85)',
  },
  ring: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: colors.primaryLight,
  },
  check: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
