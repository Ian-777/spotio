import React, {
    useEffect,
    useState,
} from "react";

import {
    View,
    Text,
    Image,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { Ionicons } from "@expo/vector-icons";

import API_URL from "../config/api";

const ACCENT_COLOR = "#7C3AED";

export default function AllEventsScreen({ navigation }) {

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadEvents();
    }, []);

    async function loadEvents() {

        try {

            setLoading(true);

            const response = await fetch(`${API_URL}/events`);

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Error cargando eventos"
                );
            }

            setEvents(Array.isArray(data) ? data : []);

        } catch (error) {

            console.log("ERROR LOAD ALL EVENTS:", error);

            setEvents([]);

        } finally {

            setLoading(false);

        }

    }

    function formatDate(date) {

        if (!date) {
            return "Fecha por confirmar";
        }

        try {

            const parsed = new Date(date);

            if (Number.isNaN(parsed.getTime())) {
                return "Fecha por confirmar";
            }

            return parsed.toLocaleDateString("es-CO", {
                day: "numeric",
                month: "short",
                timeZone: "America/Bogota",
            });

        } catch {

            return "Fecha por confirmar";

        }

    }

    function formatTime(time) {

        if (!time) {
            return "";
        }

        const parts = String(time).split(":");

        if (parts.length < 2) {
            return time;
        }

        let hour = Number(parts[0]);

        const minutes = parts[1];

        const period = hour >= 12 ? "PM" : "AM";

        hour = hour % 12 || 12;

        return `${hour}:${minutes} ${period}`;

    }

    function renderEvent({ item }) {

        const image = item.image_url || null;

        const imageUrl =
            image && image.startsWith("http")
                ? image
                : image
                    ? `${API_URL}${image}`
                    : null;

        return (

            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.85}
                onPress={() =>
                    navigation.navigate("EventDetails", {
                        eventId: item.event_id,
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
                                name="calendar-outline"
                                size={38}
                                color="#555"
                            />

                        </View>

                    )}

                    {item.event_type_name && (

                        <View style={styles.typeBadge}>

                            <Text style={styles.typeText}>
                                {item.event_type_name}
                            </Text>

                        </View>

                    )}

                </View>

                <View style={styles.info}>

                    <Text style={styles.name} numberOfLines={2}>
                        {item.name}
                    </Text>

                    {item.start_date && (

                        <View style={styles.infoRow}>

                            <Ionicons
                                name="calendar-outline"
                                size={14}
                                color={ACCENT_COLOR}
                            />

                            <Text style={styles.infoText} numberOfLines={1}>
                                {formatDate(item.start_date)}
                            </Text>

                        </View>

                    )}

                    {item.start_time && (

                        <View style={styles.infoRow}>

                            <Ionicons
                                name="time-outline"
                                size={14}
                                color={ACCENT_COLOR}
                            />

                            <Text style={styles.infoText}>
                                {formatTime(item.start_time)}
                            </Text>

                        </View>

                    )}

                    {item.store_name && (

                        <View style={styles.infoRow}>

                            <Ionicons
                                name="location-outline"
                                size={14}
                                color="#777"
                            />

                            <Text style={styles.location} numberOfLines={1}>
                                {item.store_name}
                            </Text>

                        </View>

                    )}

                </View>

            </TouchableOpacity>

        );

    }

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator
                    size="large"
                    color={ACCENT_COLOR}
                />
            </View>
        );
    }

    return (

        <SafeAreaView style={styles.container} edges={["top"]}>

            <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

            <FlatList
                data={events}
                keyExtractor={(item) => String(item.event_id)}
                renderItem={renderEvent}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <Text style={styles.empty}>
                        No hay eventos disponibles por ahora.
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

    centerContainer: {
        flex: 1,
        backgroundColor: "#0D0D0D",
        justifyContent: "center",
        alignItems: "center",
    },

    listContent: {
        padding: 16,
        paddingBottom: 40,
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
        width: 110,
        height: 110,
        position: "relative",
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

    typeBadge: {
        position: "absolute",
        left: 6,
        bottom: 6,
        backgroundColor: "rgba(13,13,13,0.88)",
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: 8,
    },

    typeText: {
        color: "#FFFFFF",
        fontSize: 10,
        fontWeight: "700",
    },

    info: {
        flex: 1,
        padding: 12,
        justifyContent: "center",
    },

    name: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
        marginBottom: 6,
    },

    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 3,
    },

    infoText: {
        color: "#AAAAAA",
        fontSize: 12,
        flex: 1,
    },

    location: {
        color: "#777",
        fontSize: 12,
        flex: 1,
    },

});