import { useContext, useState } from "react";

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Platform,
    Alert,
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";

import { AuthContext } from "../context/AuthContext";

import PrimaryButton from "../components/common/PrimaryButton";

import { republishEvent } from "../services/eventsService";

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

export default function RepublishEventScreen({ route, navigation }) {

    const { event } = route.params;

    const { userToken } = useContext(AuthContext);

    const [startDate, setStartDate] = useState(new Date());
    const [startTime, setStartTime] = useState(
        event.start_time ? event.start_time.slice(0, 5) : "20:00"
    );

    const [hasEnd, setHasEnd] = useState(Boolean(event.end_date));
    const [endDate, setEndDate] = useState(new Date());
    const [endTime, setEndTime] = useState(
        event.end_time ? event.end_time.slice(0, 5) : "23:00"
    );

    const [picker, setPicker] = useState(null);
    const [saving, setSaving] = useState(false);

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

    async function handleSubmit() {

        try {

            setSaving(true);

            const result = await republishEvent(
                userToken,
                event.event_id,
                {
                    start_date: formatDate(startDate),
                    start_time: startTime,
                    end_date: hasEnd ? formatDate(endDate) : null,
                    end_time: hasEnd ? endTime : null,
                }
            );

            Alert.alert("Listo", result.message);

            navigation.goBack();

        } catch (error) {

            Alert.alert(
                "Error",
                error.message || "No fue posible republicar el evento."
            );

        } finally {

            setSaving(false);

        }

    }

    return (

        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
        >

            <Text style={styles.title}>{event.name}</Text>

            <Text style={styles.subtitle}>
                Elige las nuevas fechas. El resto de la información se conserva.
            </Text>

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

            <View style={styles.submit}>
                <PrimaryButton
                    title={saving ? "Republicando..." : "Republicar evento"}
                    onPress={handleSubmit}
                    disabled={saving}
                />
            </View>

        </ScrollView>

    );

}

const styles = StyleSheet.create({

    container: { flex: 1, backgroundColor: "#0D0D0D" },

    content: { padding: 20, paddingBottom: 60 },

    title: { color: "#FFFFFF", fontSize: 22, fontWeight: "700" },

    subtitle: { color: "#A1A1AA", fontSize: 13, marginTop: 6, marginBottom: 24, lineHeight: 18 },

    label: { color: "#FFFFFF", fontSize: 15, fontWeight: "700", marginBottom: 10 },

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

    submit: { marginTop: 24 },

});