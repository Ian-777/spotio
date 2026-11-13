import React, {
    useEffect,
    useState,
    useContext,
} from "react";

import {
    View,
    Text,
    Image,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    StatusBar,
    Alert,
    Share,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import API_URL from "../config/api";

import {
    getEventDetails,
    archiveEvent,
} from "../services/eventsService";

import {
    getStoreById,
    getStoreAdmins,
} from "../services/storesService";

import {
    formatEventDate,
    formatEventTime,
} from "../utils/eventFormat";

import {
    useLocation,
} from "../context/LocationContext";

import {
    AuthContext,
} from "../context/AuthContext";

import EventGallery from "../components/events/EventGallery";
import EventComments from "../components/events/EventComments";

import {
    getDistance,
    formatDistance,
} from "../utils/distance";

import EventMap from "../components/events/EventMap";

const ACCENT_COLOR = "#7C3AED";

export default function EventDetailsScreen({ route, navigation }) {

    const { eventId } = route.params;
    const { location } = useLocation();
    const { userToken, user } = useContext(AuthContext);
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadingStore, setLoadingStore] = useState(false);
    const [canManage, setCanManage] = useState(false);
    const [archiving, setArchiving] = useState(false);

    useEffect(() => {
        loadEvent();
    }, [eventId]);

    useEffect(() => {

        const unsubscribe = navigation.addListener("focus", () => {
            loadEvent();
        });

        return unsubscribe;

    }, [navigation, eventId]);

    async function loadEvent() {

        try {

            setLoading(true);

            const data = await getEventDetails(eventId);

            setEvent(data);

            checkCanManage(data);

        } catch (error) {

            console.log("ERROR LOAD EVENT DETAILS:", error);

            setEvent(null);

        } finally {

            setLoading(false);

        }

    }

    async function checkCanManage(eventData) {

        if (!userToken) {
            setCanManage(false);
            return;
        }

        if (eventData.created_by === user?.user_id) {
            setCanManage(true);
            return;
        }

        if (!eventData.store_id) {
            setCanManage(false);
            return;
        }

        try {

            // Responde 200 solo a miembros del equipo
            // del establecimiento (403 al resto).
            await getStoreAdmins(userToken, eventData.store_id);

            setCanManage(true);

        } catch (error) {

            setCanManage(false);

        }

    }

    function handleArchivePress() {

        Alert.alert(
            "Archivar evento",
            "El evento dejará de ser público, pero podrás verlo en \"Eventos archivados\" y republicarlo más adelante.",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Archivar",
                    onPress: archiveCurrentEvent,
                },
            ]
        );

    }

    async function archiveCurrentEvent() {

        try {

            setArchiving(true);

            await archiveEvent(userToken, event.event_id);

            Alert.alert(
                "Listo",
                "El evento fue archivado."
            );

            navigation.goBack();

        } catch (error) {

            console.log("ERROR ARCHIVE EVENT:", error);

            Alert.alert(
                "Error",
                error.message || "No fue posible archivar el evento."
            );

        } finally {

            setArchiving(false);

        }

    }

    async function handleStorePress() {

        if (!event.store_id) {
            return;
        }

        try {

            setLoadingStore(true);

            const store = await getStoreById(event.store_id);

            navigation.navigate("StoreDetails", { store });

        } catch (error) {

            console.log("ERROR LOAD EVENT STORE:", error);

        } finally {

            setLoadingStore(false);

        }

    }

    async function handleShareEvent() {
        try {
            const deepLink = `skodi://event/${event.event_id}`;
            const dateText = formatEventDate(event.start_date);
            const whereText = [event.address, event.locality_name]
                .filter(Boolean)
                .join(", ");

            const message =
                `🎟️ *${event.name}*\n` +
                `📅 ${dateText}\n` +
                (whereText ? `📍 ${whereText}\n` : "") +
                `\nMira todos los detalles en SKODI:\n${deepLink}`;

            await Share.share({
                message,
                title: event.name,
            });
        } catch (error) {
            console.log("ERROR SHARE EVENT:", error);
        }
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

    if (!event) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>
                    No fue posible cargar este evento.
                </Text>
            </View>
        );
    }

    const imageUrl =
        event.image_url && event.image_url.startsWith("http")
            ? event.image_url
            : event.image_url
                ? `${API_URL}${event.image_url}`
                : null;

    const distanceText =
        location && event.latitude && event.longitude
            ? formatDistance(
                getDistance(
                    location.latitude,
                    location.longitude,
                    Number(event.latitude),
                    Number(event.longitude)
                )
            )
            : null;

    return (

        <SafeAreaView style={styles.container} edges={["top"]}>

            <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

            <ScrollView showsVerticalScrollIndicator={false}>

                <View style={{ position: "relative" }}>
                    {imageUrl ? (
                        <Image
                            source={{ uri: imageUrl }}
                            style={styles.heroImage}
                        />
                    ) : (
                        <View style={styles.heroPlaceholder}>
                            <Ionicons
                                name="calendar-outline"
                                size={54}
                                color="#555"
                            />
                        </View>
                    )}

                    <TouchableOpacity
                        style={styles.shareButton}
                        activeOpacity={0.85}
                        onPress={handleShareEvent}
                    >
                        <Ionicons
                            name="share-social-outline"
                            size={20}
                            color="#FFFFFF"
                        />
                    </TouchableOpacity>
                </View>

                <View style={styles.content}>

                    {event.event_type_name && (

                        <View style={styles.typeBadge}>

                            <Ionicons
                                name={event.event_type_icon || "calendar-outline"}
                                size={14}
                                color={ACCENT_COLOR}
                            />

                            <Text style={styles.typeBadgeText}>
                                {event.event_type_name}
                            </Text>

                        </View>

                    )}

                    <Text style={styles.name}>
                        {event.name}
                    </Text>

                    <View style={styles.infoRow}>

                        <Ionicons
                            name="calendar-outline"
                            size={18}
                            color={ACCENT_COLOR}
                        />

                        <Text style={styles.infoText}>
                            {formatEventDate(event.start_date)}
                            {event.end_date && event.end_date !== event.start_date
                                ? ` — ${formatEventDate(event.end_date)}`
                                : ""}
                        </Text>

                    </View>

                    {event.start_time && (

                        <View style={styles.infoRow}>

                            <Ionicons
                                name="time-outline"
                                size={18}
                                color={ACCENT_COLOR}
                            />

                            <Text style={styles.infoText}>
                                {formatEventTime(event.start_time)}
                                {event.end_time
                                    ? ` - ${formatEventTime(event.end_time)}`
                                    : ""}
                            </Text>

                        </View>

                    )}

                    {distanceText && (

                        <View style={styles.infoRow}>

                            <Ionicons
                                name="navigate-outline"
                                size={18}
                                color={ACCENT_COLOR}
                            />

                            <Text style={styles.infoText}>
                                A {distanceText} de tu ubicación
                            </Text>

                        </View>

                    )}

                    {event.address && (

                        <View style={styles.infoRow}>

                            <Ionicons
                                name="location-outline"
                                size={18}
                                color={ACCENT_COLOR}
                            />

                            <Text style={styles.infoText}>
                                {event.address}
                                {event.locality_name ? `, ${event.locality_name}` : ""}
                            </Text>

                        </View>

                    )}

                    {event.description && (

                        <View style={styles.descriptionContainer}>

                            <Text style={styles.sectionTitle}>
                                Descripción
                            </Text>

                            <Text style={styles.description}>
                                {event.description}
                            </Text>

                        </View>

                    )}

                    {event.store_id && (

                        <TouchableOpacity
                            style={styles.storeCard}
                            activeOpacity={0.85}
                            disabled={loadingStore}
                            onPress={handleStorePress}
                        >

                            <View style={styles.storeIconContainer}>

                                <Ionicons
                                    name="storefront-outline"
                                    size={22}
                                    color={ACCENT_COLOR}
                                />

                            </View>

                            <View style={styles.storeInfo}>

                                <Text style={styles.storeLabel}>
                                    Organizado por
                                </Text>

                                <Text style={styles.storeName}>
                                    {event.store_name}
                                </Text>

                            </View>

                            {loadingStore ? (

                                <ActivityIndicator
                                    size="small"
                                    color={ACCENT_COLOR}
                                />

                            ) : (

                                <Ionicons
                                    name="chevron-forward"
                                    size={20}
                                    color="#666"
                                />

                            )}

                        </TouchableOpacity>

                    )}

                    {canManage && (

                        <TouchableOpacity
                            style={styles.editButton}
                            activeOpacity={0.85}
                            onPress={() =>
                                navigation.navigate("EditEvent", {
                                    eventId: event.event_id,
                                })
                            }
                        >

                            <Ionicons
                                name="create-outline"
                                size={18}
                                color={ACCENT_COLOR}
                            />

                            <Text style={styles.editButtonText}>
                                Editar evento
                            </Text>

                        </TouchableOpacity>

                    )}

                    {canManage && (

                        <TouchableOpacity
                            style={styles.archiveButton}
                            activeOpacity={0.85}
                            disabled={archiving}
                            onPress={handleArchivePress}
                        >

                            <Ionicons
                                name="archive-outline"
                                size={18}
                                color="#F59E0B"
                            />

                            <Text style={styles.archiveButtonText}>
                                {archiving ? "Archivando..." : "Archivar evento"}
                            </Text>

                        </TouchableOpacity>

                    )}

                    <EventGallery
                        eventId={event.event_id}
                        userToken={userToken}
                        images={event.images}
                        onChanged={loadEvent}
                    />

                    <EventMap
                        latitude={event.latitude}
                        longitude={event.longitude}
                        title={event.name}
                    />

                    <EventComments
                        eventId={event.event_id}
                        userToken={userToken}
                        currentUserId={user?.user_id}
                        canModerate={canManage}
                    />

                </View>

            </ScrollView>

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
        paddingHorizontal: 30,
    },

    errorText: {
        color: "#EF4444",
        fontSize: 15,
        textAlign: "center",
    },

    heroImage: {
        width: "100%",
        height: 260,
    },

    heroPlaceholder: {
        width: "100%",
        height: 260,
        backgroundColor: "#111",
        alignItems: "center",
        justifyContent: "center",
    },

    shareButton: {
        position: "absolute",
        top: 16,
        right: 16,
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "rgba(0,0,0,0.55)",
        alignItems: "center",
        justifyContent: "center",
    },

    content: {
        padding: 20,
    },

    typeBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        alignSelf: "flex-start",
        backgroundColor: "rgba(124,58,237,0.15)",
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 5,
        marginBottom: 14,
    },

    typeBadgeText: {
        color: ACCENT_COLOR,
        fontSize: 12,
        fontWeight: "700",
    },

    name: {
        color: "#FFFFFF",
        fontSize: 26,
        fontWeight: "700",
        marginBottom: 18,
    },

    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 12,
    },

    infoText: {
        color: "#DDDDDD",
        fontSize: 15,
        flex: 1,
    },

    descriptionContainer: {
        marginTop: 16,
        marginBottom: 20,
    },

    sectionTitle: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 10,
    },

    description: {
        color: "#CCCCCC",
        fontSize: 15,
        lineHeight: 22,
    },

    editButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        borderWidth: 1,
        borderColor: "rgba(124,58,237,0.5)",
        backgroundColor: "rgba(124,58,237,0.08)",
        borderRadius: 12,
        paddingVertical: 12,
        marginBottom: 12,
    },

    editButtonText: {
        color: ACCENT_COLOR,
        fontSize: 14,
        fontWeight: "700",
    },

    archiveButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        borderWidth: 1,
        borderColor: "rgba(245,158,11,0.5)",
        backgroundColor: "rgba(245,158,11,0.08)",
        borderRadius: 12,
        paddingVertical: 12,
        marginBottom: 20,
    },

    archiveButtonText: {
        color: "#F59E0B",
        fontSize: 14,
        fontWeight: "700",
    },

    storeCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#171717",
        borderRadius: 14,
        padding: 14,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.06)",
    },

    storeIconContainer: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: "rgba(124,58,237,0.12)",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },

    storeInfo: {
        flex: 1,
    },

    storeLabel: {
        color: "#777",
        fontSize: 12,
    },

    storeName: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
        marginTop: 2,
    },

});