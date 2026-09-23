import {
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

import EventForm from "../events/EventForm";

import {
  getStoreEvents,
} from "../../services/storesService";

import API_URL from "../../config/api";

const ACCENT_COLOR = "#7C3AED";

const STATUS_LABELS = {
  pending: "Pendiente",
  approved: "Publicado",
  rejected: "Rechazado",
};

export default function EventsSection({
  storeId,
  userToken,
}) {

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const loadEvents = useCallback(async () => {

    try {

      setLoading(true);

      const data = await getStoreEvents(
        userToken,
        storeId
      );

      setEvents(data);

    } catch (error) {

      console.log("ERROR LOAD STORE EVENTS:", error);

    } finally {

      setLoading(false);

    }

  }, [storeId, userToken]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  function handleCreated() {

    setShowForm(false);

    loadEvents();

  }

  if (showForm) {
    return (

      <View style={styles.wrapper}>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setShowForm(false)}
        >

          <Text style={styles.backButtonText}>
            ← Volver a la lista
          </Text>

        </TouchableOpacity>

        <EventForm
          storeId={storeId}
          userToken={userToken}
          onSuccess={handleCreated}
        />

      </View>

    );
  }

  return (

    <View style={styles.wrapper}>

      <TouchableOpacity
        style={styles.createButton}
        onPress={() => setShowForm(true)}
      >

        <Text style={styles.createButtonText}>
          + Crear evento
        </Text>

      </TouchableOpacity>

      {loading ? (

        <ActivityIndicator
          size="large"
          color={ACCENT_COLOR}
          style={styles.loading}
        />

      ) : events.length === 0 ? (

        <Text style={styles.emptyText}>
          Aún no has creado ningún evento.
        </Text>

      ) : (

        events.map((event) => (

          <View
            key={event.event_id}
            style={styles.eventCard}
          >

            {event.image_url ? (

              <Image
                source={{
                  uri: `${API_URL}${event.image_url}`,
                }}
                style={styles.eventImage}
              />

            ) : (

              <View style={styles.eventImagePlaceholder} />

            )}

            <View style={styles.eventInfo}>

              <Text style={styles.eventName}>
                {event.name}
              </Text>

              <Text style={styles.eventDate}>
                {event.start_date}
                {event.start_time ? ` · ${event.start_time}` : ""}
              </Text>

              <View style={styles.statusBadge}>

                <Text style={styles.statusBadgeText}>
                  {STATUS_LABELS[event.status] || event.status}
                </Text>

              </View>

            </View>

          </View>

        ))

      )}

    </View>

  );

}

const styles = StyleSheet.create({

  wrapper: {
    paddingBottom: 40,
  },

  createButton: {
    backgroundColor: "rgba(124,58,237,0.15)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ACCENT_COLOR,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 20,
  },

  createButtonText: {
    color: ACCENT_COLOR,
    fontSize: 15,
    fontWeight: "700",
  },

  backButton: {
    marginBottom: 16,
  },

  backButtonText: {
    color: ACCENT_COLOR,
    fontSize: 14,
    fontWeight: "600",
  },

  loading: {
    marginTop: 30,
  },

  emptyText: {
    color: "#71717A",
    fontSize: 14,
    textAlign: "center",
    marginTop: 30,
  },

  eventCard: {
    flexDirection: "row",
    backgroundColor: "#181818",
    borderRadius: 14,
    marginBottom: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },

  eventImage: {
    width: 80,
    height: 80,
  },

  eventImagePlaceholder: {
    width: 80,
    height: 80,
    backgroundColor: "#222222",
  },

  eventInfo: {
    flex: 1,
    padding: 12,
    justifyContent: "center",
  },

  eventName: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  eventDate: {
    color: "#A1A1AA",
    fontSize: 12,
    marginTop: 4,
  },

  statusBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(124,58,237,0.15)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 6,
  },

  statusBadgeText: {
    color: ACCENT_COLOR,
    fontSize: 11,
    fontWeight: "700",
  },

});