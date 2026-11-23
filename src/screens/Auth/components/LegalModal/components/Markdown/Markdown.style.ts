import { StyleSheet } from 'react-native';
import colors from '@utils/colors';

// react-native-markdown-display stil anahtarları
export default StyleSheet.create({
  body: {
    fontFamily: 'Comfortaa-Medium',
    fontSize: 14,
    lineHeight: 23,
    color: colors.textSecondary,
  },
  heading1: {
    fontFamily: 'Comfortaa-Bold',
    fontSize: 24,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  heading2: {
    fontFamily: 'Comfortaa-Bold',
    fontSize: 16,
    lineHeight: 24,
    color: colors.textPrimary,
    marginTop: 26,
    marginBottom: 4,
  },
  paragraph: {
    marginTop: 6,
    marginBottom: 6,
  },
  strong: {
    fontFamily: 'Comfortaa-Bold',
    fontWeight: 'normal',
    color: colors.textPrimary,
  },
  link: {
    fontFamily: 'Comfortaa-Bold',
    color: colors.primaryStrong,
    textDecorationLine: 'underline',
  },
  bullet_list: { marginTop: 4, marginBottom: 4 },
  list_item: { marginVertical: 2 },
  bullet_list_icon: {
    color: colors.primaryStrong,
    marginLeft: 4,
    marginRight: 10,
  },
  code_inline: {
    fontFamily: 'Comfortaa-Medium',
    color: colors.primaryStrong,
    backgroundColor: colors.primarySoft,
    borderWidth: 0,
    borderRadius: 4,
  },
  table: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.white,
    marginVertical: 10,
  },
  thead: { backgroundColor: colors.primarySoft },
  th: {
    flex: 1,
    padding: 10,
    fontFamily: 'Comfortaa-Bold',
    color: colors.primaryStrong,
  },
  tr: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  td: { flex: 1, padding: 10 },
});
