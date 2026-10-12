import React from "react";

import {
    View,
    Text,
    StyleSheet,
} from "react-native";

import {
    Ionicons,
} from "@expo/vector-icons";

export default function VerifiedBadge() {

    return (

        <View style={styles.badge}>

            <Ionicons
                name="checkmark-circle"
                size={12}
                color="#22C55E"
            />

            <Text style={styles.text}>
                Verificado
            </Text>

        </View>

    );

}

const styles = StyleSheet.create({

    badge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        alignSelf: "flex-start",
        backgroundColor: "rgba(34,197,94,0.12)",
        borderRadius: 8,
        paddingHorizontal: 7,
        paddingVertical: 3,
    },

    text: {
        color: "#22C55E",
        fontSize: 11,
        fontWeight: "700",
    },

});