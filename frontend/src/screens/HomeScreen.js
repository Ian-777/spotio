import React from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
} from "react-native";

export default function HomeScreen({ navigation }) {
    return (
        <View style={styles.container}>

            {/* =========================
          HEADER / BUSCADOR
      ========================= */}

            <TouchableOpacity
                style={styles.searchBar}
                onPress={() =>
                    navigation.navigate("Search")
                }
            >
                <Text style={styles.searchText}>
                    ¿Qué estás buscando?
                </Text>
            </TouchableOpacity>


            {/* =========================
          TÍTULO
      ========================= */}

            <Text style={styles.title}>
                Descubre Spotio
            </Text>

            <Text style={styles.subtitle}>
                Encuentra lugares cerca de ti
            </Text>


            {/* =========================
          EXPLORAR
      ========================= */}

            <TouchableOpacity
                style={styles.exploreButton}
                onPress={() =>
                    navigation.navigate("Cities")
                }
            >
                <Text style={styles.exploreText}>
                    Explorar lugares
                </Text>
            </TouchableOpacity>


            {/* =========================
          CERCA DE TI
      ========================= */}

            <View style={styles.section}>

                <Text style={styles.sectionTitle}>
                    Cerca de ti
                </Text>

                <Text style={styles.sectionText}>
                    Próximamente mostraremos establecimientos
                    cercanos a tu ubicación.
                </Text>

            </View>

        </View>
    );
}


const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#0D0D0D",
        padding: 20,
    },


    searchBar: {
        height: 52,
        backgroundColor: "#171717",
        borderRadius: 14,
        justifyContent: "center",
        paddingHorizontal: 18,
        marginBottom: 35,
    },


    searchText: {
        color: "#888",
        fontSize: 16,
    },


    title: {
        color: "#FFFFFF",
        fontSize: 30,
        fontWeight: "bold",
        marginBottom: 8,
    },


    subtitle: {
        color: "#999",
        fontSize: 16,
        marginBottom: 30,
    },


    exploreButton: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        paddingVertical: 16,
        alignItems: "center",
    },


    exploreText: {
        color: "#0D0D0D",
        fontSize: 16,
        fontWeight: "bold",
    },


    section: {
        marginTop: 40,
    },


    sectionTitle: {
        color: "#FFFFFF",
        fontSize: 21,
        fontWeight: "bold",
        marginBottom: 10,
    },


    sectionText: {
        color: "#777",
        fontSize: 15,
        lineHeight: 22,
    },

});