import React from "react";

import {
    View,
    Text,
    Image,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { Ionicons } from "@expo/vector-icons";

import API_URL from "../config/api";

import { formatDistance } from "../utils/distance";

export default function StoreListScreen({ navigation, route }) {

    const { title, stores = [] } = route.params;

    function renderStore({ item }) {

        const rawImage =
            item.images?.find(
                (img) => img.is_primary === true || img.image_type === "cover"
            )?.image_url ||
            item.images?.[0]?.image_url ||
            item.image_url ||
            null;

        const imageUrl =
            rawImage && rawImage.startsWith("http")
                ? rawImage
                : rawImage
                    ? `${API_URL}${rawImage}`
                    : null;

        return (

            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.85}
                onPress={() =>
                    navigation.navigate("StoreDetails", {
                        store: item,
                    })
                }
            >

                <View style={styles.imageContainer}>

                    {imageUrl ? (

                        <Image
                            source={{ uri: imageUrl }}
                            style={styles.image}
                            resizeMode="cover"
                        />

                    ) : (

                        <View style={styles.imagePlaceholder}>

                            <Ionicons
                                name="storefront-outline"
                                size={38}
                                color="#555"
                            />

                        </View>

                    )}

                </View>

                <View style={styles.info}>

                    <Text style={styles.name} numberOfLines={1}>
                        {item.name}
                    </Text>

                    {item.category_name && (

                        <Text style={styles.category} numberOfLines={1}>
                            {item.category_name}
                        </Text>

                    )}

                    {item.locality_name && (

                        <Text style={styles.location} numberOfLines={1}>
                            {item.locality_name}
                            {item.neighborhood_name ? ` · ${item.neighborhood_name}` : ""}
                        </Text>

                    )}

                    {typeof item.distance === "number" && (

                        <View style={styles.distanceRow}>

                            <Ionicons
                                name="location-outline"
                                size={13}
                                color="#7C3AED"
                            />

                            <Text style={styles.distanceText}>
                                {formatDistance(item.distance)}
                            </Text>

                        </View>

                    )}

                    {item.average_rating && (

                        <View style={styles.ratingRow}>

                            <Ionicons name="star" size={13} color="#F5C542" />

                            <Text style={styles.ratingText}>
                                {Number(item.average_rating).toFixed(1)}
                            </Text>

                        </View>

                    )}

                </View>

            </TouchableOpacity>

        );

    }

    return (

        <SafeAreaView style={styles.container} edges={["top"]}>

            <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

            <FlatList
                data={stores}
                keyExtractor={(item) => String(item.store_id)}
                renderItem={renderStore}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                ListHeaderComponent={
                    <Text style={styles.headerTitle}>{title}</Text>
                }
                ListEmptyComponent={
                    <Text style={styles.empty}>
                        No hay establecimientos para mostrar.
                    </Text>
                }
            />

        </SafeAreaView>

    );

}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#0D0D0D",
    },

    listContent: {
        padding: 16,
        paddingBottom: 40,
    },

    headerTitle: {
        color: "#FFFFFF",
        fontSize: 22,
        fontWeight: "700",
        marginBottom: 16,
    },

    empty: {
        color: "#777",
        textAlign: "center",
        marginTop: 40,
        fontSize: 15,
    },

    card: {
        flexDirection: "row",
        backgroundColor: "#171717",
        borderRadius: 16,
        marginBottom: 12,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.06)",
    },

    imageContainer: {
        width: 100,
        height: 100,
        backgroundColor: "#111",
    },

    image: {
        width: "100%",
        height: "100%",
    },

    imagePlaceholder: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },

    info: {
        flex: 1,
        padding: 12,
        justifyContent: "center",
    },

    name: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },

    category: {
        color: "#7C3AED",
        fontSize: 13,
        marginTop: 4,
        fontWeight: "600",
    },

    location: {
        color: "#777",
        fontSize: 12,
        marginTop: 4,
    },

    distanceRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        marginTop: 6,
    },

    distanceText: {
        color: "#7C3AED",
        fontSize: 12,
        fontWeight: "600",
    },

    ratingRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        marginTop: 6,
    },

    ratingText: {
        color: "#CCCCCC",
        fontSize: 12,
        fontWeight: "600",
    },

});