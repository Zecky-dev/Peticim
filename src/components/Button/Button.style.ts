import { StyleSheet } from "react-native";
export default StyleSheet.create({
    label: {
        fontFamily: 'Comfortaa-Bold',
        fontWeight: '700',
        fontSize: 15,
    },
    container: {
        padding: 12,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 4
    },
    pill: {
        height: 54,
        padding: 0,
        borderRadius: 27,
        gap: 10,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.28,
        shadowRadius: 14,
        elevation: 8,
    },
});
