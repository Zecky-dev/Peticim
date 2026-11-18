import colors from "@utils/colors";
import { StyleSheet } from "react-native";
export default StyleSheet.create({
    container: {
        flexDirection: 'row',
        gap: 6,
    },
    checkboxButton: {
        width: 20,
        height: 20,
        borderRadius: 6,
        borderColor: colors.primary,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxLabel: {
        fontFamily: 'Comfortaa-Bold',
        bottom: 2,
    },
    labelContainer: {
        flex: 1,
    },

    // variant="large"
    containerLarge: {
        alignItems: 'flex-start',
        gap: 12,
    },
    checkboxButtonLarge: {
        width: 34,
        height: 34,
        borderRadius: 10,
        borderColor: colors.border,
        backgroundColor: colors.white,
    },
    checkboxButtonLargeChecked: {
        borderColor: colors.primaryLight,
        backgroundColor: colors.primaryLight,
    },
    checkboxLabelLarge: {
        flex: 1,
        bottom: 0,
        fontFamily: 'Comfortaa-Medium',
        fontSize: 13,
        lineHeight: 22,
    },
});
