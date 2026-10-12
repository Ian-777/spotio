import React, {
  useContext,
  useState,
  useCallback,
} from "react";

import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { useFocusEffect } from "@react-navigation/native";

import { Ionicons } from "@expo/vector-icons";

import API_URL from "../config/api";

import { AuthContext } from "../context/AuthContext";

import {
  getPendingEvents,
  moderateEvent,
} from "../services/eventsService";

import {
  formatEventDate,
  formatEventTime,
} from "../utils/eventFormat";

const ACCENT_COLOR = "#7C3AED";

export default function ModerationScreen() {

  const { userToken } = useContext(AuthContext);

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const loadEvents = useCallback(async () => {

    try {

      setLoading(true);

      const data = await getPendingEvents(userToken);

      setEvents(Array.isArray(data) ? data : []);

    } catch (error) {

      console.log("ERROR LOAD PENDING EVENTS:", error);

      Alert.alert(
        "Error",
        error.message || "No fue posible cargar los eventos."
      );

      setEvents([]);

    } finally {

      setLoading(false);

    }

  }, [userToken]);

  useFocusEffect(
    useCallback(() => {
      loadEvents();
    }, [loadEvents])
  );

  function confirmModeration(event, status) {

    const isApprove = status === "approved";

    Alert.alert(
      isApprove ? "Aprobar evento" : "Rechazar evento",
      isApprove
        ? `"${event.name}" será visible para todos.`
        : `"${event.name}" no se publicará.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: isApprove ? "Aprobar" : "Rechazar",
          style: isApprove ? "default" : "destructive",
          onPress: () => applyModeration(event, status),
        },
      ]
    );

  }

  async function applyModeration(event, status) {

    try {

      setProcessingId(event.event_id);

      await moderateEvent(
        userToken,
        event.event_id,
        status
      );

      setEvents((prev) =>
        prev.filter(
          (item) => item.event_id !== event.event_id
        )
      );

    } catch (error) {

      console.log("ERROR MODERATE EVENT:", error);

      Alert.alert(
        "Error",
        error.message || "No fue posible moderar el evento."
      );

      // Puede que otro admin ya lo haya moderado.
      loadEvents();

    } finally {

      setProcessingId(null);

    }

  }

  function renderEvent({ item }) {

    const imageUrl =
      item.image_url && item.image_url.startsWith("http")
        ? item.image_url
        : item.image_url
        ? `${API_URL}${item.image_url}`
        : null;

    const isProcessing = processingId === item.event_id;

    return (

      <View style={styles.card}>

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

        <View style={styles.body}>

          {item.event_type_name && (

            <Text style={styles.type}>
              {item.event_type_name}
            </Text>

          )}

          <Text style={styles.name}>
            {item.name}
          </Text>

          {item.description ? (

            <Text style={styles.description}>
              {item.description}
            </Text>

          ) : (

            <Text style={styles.noDescription}>
              Sin descripción
            </Text>

          )}

          <View style={styles.infoRow}>

            <Ionicons
              name="calendar-outline"
              size={14}
              color={ACCENT_COLOR}
            />

            <Text style={styles.infoText}>
              {formatEventDate(item.start_date)}
              {item.start_time
                ? ` · ${formatEventTime(item.start_time)}`
                : ""}
            </Text>

          </View>

          {(item.address || item.locality_name) && (

            <View style={styles.infoRow}>

              <Ionicons
                name="location-outline"
                size={14}
                color={ACCENT_COLOR}
              />

              <Text style={styles.infoText}>
                {[item.address, item.locality_name]
                  .filter(Boolean)
                  .join(", ")}
              </Text>

            </View>

          )}

          <View style={styles.infoRow}>

            <Ionicons
              name="person-outline"
              size={14}
              color={ACCENT_COLOR}
            />

            <Text style={styles.infoText}>
              Creado por {item.created_by_name || "usuario"}
            </Text>

          </View>

          <View style={styles.actions}>

            <TouchableOpacity
              style={[styles.button, styles.rejectButton]}
              activeOpacity={0.85}
              disabled={isProcessing}
              onPress={() => confirmModeration(item, "rejected")}
            >

              <Text style={styles.rejectText}>
                Rechazar
              </Text>

            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.approveButton]}
              activeOpacity={0.85}
              disabled={isProcessing}
              onPress={() => confirmModeration(item, "approved")}
            >

              {isProcessing ? (

                <ActivityIndicator size="small" color="#FFFFFF" />

              ) : (

                <Text style={styles.approveText}>
                  Aprobar
                </Text>

              )}

            </TouchableOpacity>

          </View>

        </View>

      </View>

    );

  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={ACCENT_COLOR} />
      </View>
    );
  }

  return (

    <SafeAreaView style={styles.container} edges={["bottom"]}>

      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

      <FlatList
        data={events}
        keyExtractor={(item) => String(item.event_id)}
        renderItem={renderEvent}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshing={loading}
        onRefresh={loadEvents}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No hay eventos pendientes de revisión. 🎉
          </Text>
        }
      />

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  container: { flex: 1, backgroundColor: "#0D0D0D" },

  centerContainer: {
    flex: 1,
    backgroundColor: "#0D0D0D",
    justifyContent: "center",
    alignItems: "center",
  },

  listContent: { padding: 16, paddingBottom: 40 },

  empty: {
    color: "#777",
    textAlign: "center",
    marginTop: 40,
    fontSize: 15,
  },

  card: {
    backgroundColor: "#171717",
    borderRadius: 16,
    marginBottom: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },

  image: { width: "100%", height: 170 },

  imagePlaceholder: {
    width: "100%",
    height: 170,
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
  },

  body: { padding: 14 },

  type: {
    color: ACCENT_COLOR,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6,
  },

  name: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
  },

  description: {
    color: "#CCCCCC",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },

  noDescription: {
    color: "#666",
    fontSize: 13,
    fontStyle: "italic",
    marginBottom: 12,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
  },

  infoText: { color: "#AAAAAA", fontSize: 13, flex: 1 },

  actions: { flexDirection: "row", gap: 10, marginTop: 16 },

  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  rejectButton: {
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.6)",
    backgroundColor: "rgba(239,68,68,0.08)",
  },

  rejectText: { color: "#EF4444", fontSize: 14, fontWeight: "700" },

  approveButton: { backgroundColor: ACCENT_COLOR },

  approveText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },

});