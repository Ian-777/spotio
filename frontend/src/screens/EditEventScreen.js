import {
    useContext,
    useEffect,
    useState,
} from "react";

import {
    View,
    Text,
    Image,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Platform,
    Alert,
    ActivityIndicator,
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";

import * as ImagePicker from "expo-image-picker";

import { AuthContext } from "../context/AuthContext";

import PrimaryButton from "../components/common/PrimaryButton";
import EventGallery from "../components/events/EventGallery";

import {
    getEventForManagement,
    updateEventSchedule,
} from "../services/eventsService";

import API_URL from "../config/api";

const ACCENT_COLOR = "#7C3AED";

function pad(value) {
    return String(value).padStart(2, "0");
}

function formatDate(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatTime(date) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function timeToDate(time) {
    const [hour, minute] = time.split(":").map(Number);
    const date = new Date();
    date.setHours(hour, minute, 0, 0);
    return date;
}

export default function EditEventScreen({ route, navigation }) {

    const { eventId } = route.params;

    const { userToken } = useContext(AuthContext);

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [startDate, setStartDate] = useState(new Date());
    const [startTime, setStartTime] = useState("20:00");
    const [hasEnd, setHasEnd] = useState(false);
    const [endDate, setEndDate] = useState(new Date());
    const [endTime, setEndTime] = useState("23:00");

    const [newCoverUri, setNewCoverUri] = useState(null);

    const [picker, setPicker] = useState(null);

    useEffect(() => {
        loadEvent();
    }, [eventId]);

    async function loadEvent() {

        try {

            const data = await getEventForManagement(userToken, eventId);

            setEvent(data);

            if (data.start_date) {
                setStartDate(new Date(data.start_date));
            }

            if (data.start_time) {
                setStartTime(data.start_time.slice(0, 5));
            }

            if (data.end_date) {
                setHasEnd(true);
                setEndDate(new Date(data.end_date));
            }

            if (data.end_time) {
                setEndTime(data.end_time.slice(0, 5));
            }

        } catch (error) {

            console.log("ERROR LOAD EVENT FOR EDIT:", error);

            Alert.alert(
                "Error",
                "No fue posible cargar el evento."
            );

        } finally {

            setLoading(false);

        }

    }

    // Recarga solo el evento (para la galería),
    // sin pisar las fechas que el usuario esté editando.
    async function reloadGallery() {

        try {

            const data = await getEventForManagement(userToken, eventId);

            setEvent(data);

        } catch (error) {

            console.log("ERROR RELOAD GALLERY:", error);

        }

    }

    function handleChange(e, selected) {

        if (Platform.OS === "android") {
            setPicker(null);
        }

        if (!selected || !picker) {
            return;
        }

        if (picker === "start_date") setStartDate(selected);
        else if (picker === "start_time") setStartTime(formatTime(selected));
        else if (picker === "end_date") setEndDate(selected);
        else if (picker === "end_time") setEndTime(formatTime(selected));

        if (Platform.OS === "ios") {
            setPicker(null);
        }

    }

    async function handlePickCover() {

        const { status } =
            await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (status !== "granted") {

            Alert.alert(
                "Permiso requerido",
                "Necesitamos acceso a tus fotos para seleccionar una imagen."
            );

            return;
        }

        const result =
            await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsEditing: true,
                aspect: [16, 10],
                quality: 0.8,
            });

        if (
            !result.canceled &&
            result.assets &&
            result.assets.length > 0
        ) {
            setNewCoverUri(result.assets[0].uri);
        }

    }

    async function handleSave() {

        try {

            setSaving(true);

            const result = await updateEventSchedule(
                userToken,
                eventId,
                {
                    start_date: formatDate(startDate),
                    start_time: startTime,
                    end_date: hasEnd ? formatDate(endDate) : null,
                    end_time: hasEnd ? endTime : null,
                },
                newCoverUri
            );

            Alert.alert("Listo", result.message);

            // Si volvió a moderación, el detalle público ya
            // no está disponible: regresamos dos pantallas.
            if (
                result.event?.status === "pending" &&
                event.status !== "pending"
            ) {
                navigation.pop(2);
            } else {
                navigation.goBack();
            }

        } catch (error) {

            Alert.alert(
                "Error",
                error.message || "No fue posible guardar los cambios."
            );

        } finally {

            setSaving(false);

        }

    }

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={ACCENT_COLOR} />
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

    const currentCover =
        newCoverUri ||
        (event.image_url
            ? event.image_url.startsWith("http")
                ? event.image_url
                : `${API_URL}${event.image_url}`
            : null);

    return (

        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >

            <Text style={styles.title}>{event.name}</Text>

            <Text style={styles.subtitle}>
                El nombre no se puede cambiar. Aquí puedes editar fechas, horas y fotos.
            </Text>

            {/* =========================
          FECHAS
      ========================= */}

            <Text style={styles.label}>Inicio</Text>

            <View style={styles.row}>

                <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => setPicker("start_date")}
                >
                    <Text style={styles.dateLabel}>Fecha</Text>
                    <Text style={styles.dateText}>{formatDate(startDate)}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => setPicker("start_time")}
                >
                    <Text style={styles.dateLabel}>Hora</Text>
                    <Text style={styles.dateText}>{startTime}</Text>
                </TouchableOpacity>

            </View>

            <TouchableOpacity onPress={() => setHasEnd(!hasEnd)}>
                <Text style={styles.toggleText}>
                    {hasEnd ? "✅ Tiene fecha de fin" : "➕ Agregar fecha de fin"}
                </Text>
            </TouchableOpacity>

            {hasEnd && (

                <View style={[styles.row, styles.endRow]}>

                    <TouchableOpacity
                        style={styles.dateButton}
                        onPress={() => setPicker("end_date")}
                    >
                        <Text style={styles.dateLabel}>Fecha</Text>
                        <Text style={styles.dateText}>{formatDate(endDate)}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.dateButton}
                        onPress={() => setPicker("end_time")}
                    >
                        <Text style={styles.dateLabel}>Hora</Text>
                        <Text style={styles.dateText}>{endTime}</Text>
                    </TouchableOpacity>

                </View>

            )}

            {picker && (

                <DateTimePicker
                    value={
                        picker === "start_date" ? startDate :
                            picker === "end_date" ? endDate :
                                picker === "start_time" ? timeToDate(startTime) :
                                    timeToDate(endTime)
                    }
                    mode={picker.includes("date") ? "date" : "time"}
                    is24Hour={true}
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={handleChange}
                />

            )}

            {/* =========================
          PORTADA
      ========================= */}

            <Text style={[styles.label, styles.sectionSpacing]}>
                Foto de portada
            </Text>

            <TouchableOpacity
                style={styles.coverContainer}
                activeOpacity={0.85}
                onPress={handlePickCover}
            >

                {currentCover ? (

                    <Image
                        source={{ uri: currentCover }}
                        style={styles.coverImage}
                    />

                ) : (

                    <View style={styles.coverPlaceholder}>
                        <Text style={styles.coverPlaceholderText}>
                            📷 Toca para agregar una portada
                        </Text>
                    </View>

                )}

                <View style={styles.coverOverlay}>
                    <Text style={styles.coverOverlayText}>
                        Cambiar portada
                    </Text>
                </View>

            </TouchableOpacity>

            <PrimaryButton
                title={saving ? "Guardando..." : "Guardar cambios"}
                onPress={handleSave}
                disabled={saving}
            />

            {/* =========================
          GALERÍA (se guarda al instante)
      ========================= */}

            <View style={styles.galleryWrapper}>

                <EventGallery
                    eventId={event.event_id}
                    userToken={userToken}
                    images={event.images}
                    onChanged={reloadGallery}
                />

            </View>

        </ScrollView>

    );

}

const styles = StyleSheet.create({

    container: { flex: 1, backgroundColor: "#0D0D0D" },

    content: { padding: 20, paddingBottom: 60 },

    centerContainer: {
        flex: 1,
        backgroundColor: "#0D0D0D",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 30,
    },

    errorText: { color: "#EF4444", fontSize: 15, textAlign: "center" },

    title: { color: "#FFFFFF", fontSize: 22, fontWeight: "700" },

    subtitle: {
        color: "#A1A1AA",
        fontSize: 13,
        marginTop: 6,
        marginBottom: 24,
        lineHeight: 18,
    },

    label: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
        marginBottom: 10,
    },

    sectionSpacing: { marginTop: 24 },

    row: { flexDirection: "row", gap: 10, marginBottom: 16 },

    endRow: { marginTop: 16 },

    dateButton: {
        flex: 1,
        backgroundColor: "#181818",
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: "#333333",
    },

    dateLabel: { color: "#A1A1AA", fontSize: 12, marginBottom: 4 },

    dateText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },

    toggleText: { color: "#8B5CF6", fontSize: 14, fontWeight: "600" },

    coverContainer: {
        height: 180,
        borderRadius: 16,
        overflow: "hidden",
        marginBottom: 24,
        backgroundColor: "#181818",
        borderWidth: 1,
        borderColor: "#333333",
    },

    coverImage: { width: "100%", height: "100%" },

    coverPlaceholder: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },

    coverPlaceholderText: { color: "#71717A", fontSize: 13 },

    coverOverlay: {
        position: "absolute",
        right: 12,
        bottom: 12,
        backgroundColor: "rgba(0,0,0,0.75)",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },

    coverOverlayText: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" },

    galleryWrapper: { marginTop: 32 },

});