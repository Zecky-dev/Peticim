import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

export default StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: colors.inputBackground,
    borderRadius: 16,
    padding: 5,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: {
    position: 'absolute',
    top: 5,
    left: 5,
    height: 42,
    borderRadius: 12,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: 12,
  },
  label: {
    fontFamily: 'Comfortaa-Bold',
    fontWeight: '700',
    fontSize: 14,
    color: colors.iconMuted,
  },
  labelSelected: { color: colors.white },
});
