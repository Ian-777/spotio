import React from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Linking,
} from "react-native";

import MapView, {
    Marker,
} from "react-native-maps";

import mapDarkStyle from "../../styles/mapDarkStyle";

export default function EventMap({
    latitude,
    longitude,
    title,
}) {

    function openMaps() {

        const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

        Linking.openURL(url);

    }

    if (!latitude || !longitude) {
        return null;
    }

    return (

        <View style={styles.container}>

            <Text style={styles.title}>
                📍 Ubicación
            </Text>

            <View style={styles.mapContainer}>

                <MapView
                    style={styles.map}
                    customMapStyle={mapDarkStyle}
                    scrollEnabled={false}
                    zoomEnabled={false}
                    rotateEnabled={false}
                    pitchEnabled={false}
                    initialRegion={{
                        latitude: Number(latitude),
                        longitude: Number(longitude),
                        latitudeDelta: 0.003,
                        longitudeDelta: 0.003,
                    }}
                >

                    <Marker
                        coordinate={{
                            latitude: Number(latitude),
                            longitude: Number(longitude),
                        }}
                        title={title}
                        pinColor="#7C3AED"
                    />

                </MapView>

            </View>

            <TouchableOpacity
                style={styles.button}
                onPress={openMaps}
            >

                <Text style={styles.buttonText}>
                    Cómo llegar
                </Text>

            </TouchableOpacity>

        </View>

    );

}

const styles = StyleSheet.create({

    container: {
        backgroundColor: "#181818",
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
    },

    title: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 15,
    },

    mapContainer: {
        width: "100%",
        height: 220,
        borderRadius: 14,
        overflow: "hidden",
    },

    map: {
        flex: 1,
    },

    button: {
        marginTop: 15,
        backgroundColor: "#7C3AED",
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: "center",
    },

    buttonText: {
        color: "#FFFFFF",
        fontWeight: "bold",
        fontSize: 15,
    },

});