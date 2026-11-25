import { Dimensions, StyleSheet } from 'react-native';
import colors from '@utils/colors';

const { width } = Dimensions.get('window');
/** Önizleme dairesinin çapı: ekranın %80'i, en fazla 360. */
export const PREVIEW_SIZE = Math.min(width * 0.8, 360);

export default StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.black },
  // Arka plan: aynı fotoğrafın büyütülmüş ve bulanıklaştırılmış hali; üstüne koyu perde biner.
  blurredImage: {
    ...StyleSheet.absoluteFillObject,
    transform: [{ scale: 1.4 }],
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 8, 30, 0.55)',
  },
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  ring: {
    padding: 5,
    borderRadius: PREVIEW_SIZE,
    backgroundColor: colors.white,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 16,
  },
  image: {
    width: PREVIEW_SIZE,
    height: PREVIEW_SIZE,
    borderRadius: PREVIEW_SIZE / 2,
    backgroundColor: colors.inputBackground,
  },
  name: {
    marginTop: 24,
    fontFamily: 'Comfortaa-Bold',
    fontWeight: '700',
    fontSize: 20,
    color: colors.white,
    textAlign: 'center',
  },
  actions: {
    marginTop: 28,
    alignSelf: 'stretch',
    gap: 12,
  },
  change: { alignSelf: 'center', paddingHorizontal: 28 },
  closeText: {
    fontFamily: 'Comfortaa-Medium',
    fontWeight: '500',
    fontSize: 15,
    color: colors.white_50,
    textAlign: 'center',
    paddingVertical: 8,
  },
});
