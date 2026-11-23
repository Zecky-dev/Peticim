import colors from '@utils/colors';
import { StyleSheet } from 'react-native';
export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.screenBackground,
  },
  notFoundAnimation: {
    width: 160,
    height: 160,
  },
  emptyListingContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  listingsContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  separator: {
    height: 12,
  }
});
