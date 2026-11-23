import colors from "@utils/colors";
import { StyleSheet } from "react-native";
export default StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 24,
        // Alt gezinme çubuğunun payı: içerik görünür alanın optik ortasında durur.
        paddingBottom: 130,
    },
    emptyText: {
        color: colors.primary,
        fontFamily: 'Comfortaa-Bold',
        fontSize: 18,
        textAlign: 'center',
    },
});