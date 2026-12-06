import React, { useEffect, useRef } from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Linking,
    Animated,
    Image,
} from "react-native";

import MapView, {
    Marker,
    PROVIDER_GOOGLE,
} from "react-native-maps";

import { Ionicons } from "@expo/vector-icons";

import mapStyle from "../../config/mapStyle";
import { useLocation } from "../../context/LocationContext";
import HomeMapMarker from "../home/HomeMapMarker";

export default function StoreMap({
    store,
}) {
    const mapRef = useRef(null);
    const pulseAnim = useRef(new Animated.Value(0)).current;
    const { location } = useLocation();

    useEffect(() => {
        const loop = Animated.loop(
            Animated.timing(pulseAnim, {
                toValue: 1,
                duration: 2200,
                useNativeDriver: true,
            })
        );

        loop.start();
        return () => loop.stop();
    }, [pulseAnim]);

    if (
        !store?.latitude ||
        !store?.longitude
    ) {
        return null;
    }

    const storeLat = Number(store.latitude);
    const storeLng = Number(store.longitude);

    const hasUserLocation =
        location &&
        Number.isFinite(Number(location.latitude)) &&
        Number.isFinite(Number(location.longitude));

    const openMaps = () => {
        const url = `https://www.google.com/maps/search/?api=1&query=${storeLat},${storeLng}`;
        Linking.openURL(url);
    };

    const centerOnStore = () => {
        if (!mapRef.current) return;

        mapRef.current.animateToRegion(
            {
                latitude: storeLat,
                longitude: storeLng,
                latitudeDelta: 0.004,
                longitudeDelta: 0.004,
            },
            450
        );
    };

    const fitBothPoints = () => {
        if (!mapRef.current || !hasUserLocation) return;

        mapRef.current.fitToCoordinates(
            [
                {
                    latitude: storeLat,
                    longitude: storeLng,
                },
                {
                    latitude: Number(location.latitude),
                    longitude: Number(location.longitude),
                },
            ],
            {
                edgePadding: {
                    top: 55,
                    right: 55,
                    bottom: 55,
                    left: 55,
                },
                animated: true,
            }
        );
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>
                📍 Ubicación
            </Text>

            <View style={styles.mapContainer}>
                <MapView
                    ref={mapRef}
                    provider={PROVIDER_GOOGLE}
                    style={styles.map}
                    customMapStyle={mapStyle}
                    scrollEnabled={true}
                    zoomEnabled={true}
                    rotateEnabled={true}
                    pitchEnabled={true}
                    showsUserLocation={false}
                    showsMyLocationButton={false}
                    initialRegion={{
                        latitude: storeLat,
                        longitude: storeLng,
                        latitudeDelta: 0.004,
                        longitudeDelta: 0.004,
                    }}
                >
                    <HomeMapMarker
                        store={store}
                        onPress={centerOnStore}
                    />

                    {hasUserLocation && (
                        <Marker
                            coordinate={{
                                latitude: Number(location.latitude),
                                longitude: Number(location.longitude),
                            }}
                            anchor={{
                                x: 0.5,
                                y: 0.5,
                            }}
                            zIndex={999}
                            tracksViewChanges={true}
                        >
                            <View style={styles.myLocationMarker}>
                                <Animated.View
                                    style={[
                                        styles.myLocationPulse,
                                        {
                                            opacity: pulseAnim.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [0.45, 0],
                                            }),
                                            transform: [
                                                {
                                                    scale: pulseAnim.interpolate({
                                                        inputRange: [0, 1],
                                                        outputRange: [1, 2.0],
                                                    }),
                                                },
                                            ],
                                        },
                                    ]}
                                />

                                <View style={styles.myLocationIcon}>
                                    <Image
                                        source={require(
                                            "../../../assets/spotio-map-marker.png"
                                        )}
                                        style={styles.myLocationImage}
                                    />
                                </View>
                            </View>
                        </Marker>
                    )}
                </MapView>

                <View style={styles.mapControls}>
                    <TouchableOpacity
                        style={styles.controlButton}
                        activeOpacity={0.85}
                        onPress={centerOnStore}
                    >
                        <Ionicons
                            name="storefront-outline"
                            size={18}
                            color="#FFFFFF"
                        />
                    </TouchableOpacity>

                    {hasUserLocation && (
                        <TouchableOpacity
                            style={styles.controlButton}
                            activeOpacity={0.85}
                            onPress={fitBothPoints}
                        >
                            <Ionicons
                                name="locate"
                                size={18}
                                color="#FFFFFF"
                            />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <TouchableOpacity
                style={styles.button}
                onPress={openMaps}
            >
                <Text style={styles.buttonText}>
                    Abrir en Google Maps
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles =
    StyleSheet.create({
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
            height: 250,
            borderRadius: 14,
            overflow: "hidden",
            position: "relative",
        },

        map: {
            flex: 1,
        },

        mapControls: {
            position: "absolute",
            top: 10,
            right: 10,
            gap: 8,
        },

        controlButton: {
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: "rgba(13, 13, 13, 0.85)",
            borderWidth: 1,
            borderColor: "#333333",
            alignItems: "center",
            justifyContent: "center",
        },

        myLocationMarker: {
            width: 32,
            height: 32,
            backgroundColor: "transparent",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 999,
            elevation: 20,
        },

        myLocationPulse: {
            position: "absolute",
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: "#7C3AED",
        },

        myLocationIcon: {
            width: 31,
            height: 31,
            borderRadius: 16,
            backgroundColor: "#000000",
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1.5,
            borderColor: "#FFFFFF",
            overflow: "hidden",
        },

        myLocationImage: {
            width: 35,
            height: 35,
            borderRadius: 12,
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