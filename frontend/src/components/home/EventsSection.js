import React, {
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import {
  Ionicons,
} from "@expo/vector-icons";

import API_URL from "../../config/api";


const ACCENT_COLOR =
  "#7C3AED";


export default function EventsSection({
  onEventPress,
  navigation,
}) {

  const [
    events,
    setEvents,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(true);


  // =====================================================
  // CARGAR EVENTOS
  // =====================================================

  useEffect(() => {

    loadEvents();

  }, []);


  const loadEvents =
    async () => {

      try {

        setLoading(true);


        const url =
          `${API_URL}/events`;

        console.log(
          "🎟️ EVENTS URL:",
          url
        );


        const response =
          await fetch(url);


        const data =
          await response.json();


        console.log(
          "🎟️ EVENTS RAW:",
          data
        );


        if (!response.ok) {

          throw new Error(
            data.message ||
            "Error cargando eventos"
          );

        }


        if (
          Array.isArray(data)
        ) {

          setEvents(data);

        } else {

          setEvents([]);

        }


      } catch (error) {

        console.error(
          "❌ EVENTS ERROR:",
          error
        );

        setEvents([]);

      } finally {

        setLoading(false);

      }

    };


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {

    return (

      <View
        style={styles.loadingContainer}
      >

        <ActivityIndicator
          size="small"
          color={ACCENT_COLOR}
        />

      </View>

    );

  }


  // =====================================================
  // SIN EVENTOS
  // =====================================================

  if (!events.length) {

    return (

      <View style={styles.container}>

        <View style={styles.header}>

          <View>

            <Text style={styles.title}>
              Próximos eventos
            </Text>

            <Text style={styles.subtitle}>
              Aún no hay eventos cerca de ti
            </Text>

          </View>

        </View>

        <TouchableOpacity
          style={styles.createEventButton}
          activeOpacity={0.85}
          onPress={() => navigation?.navigate("CreateEvent")}
        >

          <Text style={styles.createEventButtonText}>
            🎉 Crea tu propio evento
          </Text>

          <Text style={styles.createEventButtonSubtitle}>
            Organiza algo espontáneo y compártelo con todos
          </Text>

        </TouchableOpacity>

      </View>

    );

  }


  // =====================================================
  // RENDER
  // =====================================================

  return (

    <View
      style={styles.container}
    >

      {/* =========================
          HEADER
      ========================= */}

      <View
        style={styles.header}
      >

        <View>

          <Text
            style={styles.title}
          >
            Próximos eventos
          </Text>


          <Text
            style={styles.subtitle}
          >
            Descubre qué está pasando cerca de ti
          </Text>

        </View>


        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() =>
            navigation?.navigate("AllEvents")
          }
        >

          <Text
            style={styles.seeAll}
          >
            Ver todos
          </Text>

        </TouchableOpacity>

      </View>


      {/* =========================
          CREAR EVENTO
      ========================= */}

      <TouchableOpacity
        style={styles.createEventButton}
        activeOpacity={0.85}
        onPress={() => navigation?.navigate("CreateEvent")}
      >

        <Text style={styles.createEventButtonText}>
          🎉 Crea tu propio evento
        </Text>

        <Text style={styles.createEventButtonSubtitle}>
          Organiza algo espontáneo y compártelo con todos
        </Text>

      </TouchableOpacity>


      {/* =========================
          EVENTOS
      ========================= */}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={
          false
        }
        contentContainerStyle={
          styles.scrollContent
        }
      >

        {events.map(
          (event) => {

            const image =
              event.image_url ||
              event.image ||
              null;


            return (

                            <TouchableOpacity
                key={`event-${event.event_id}`}
                style={styles.card}
                activeOpacity={0.9}
                onPress={() => {

                  navigation?.navigate("EventDetails", {
                    eventId: event.event_id,
                  });

                  if (
                    onEventPress
                  ) {

                    onEventPress(
                      event
                    );

                  }

                }}
              >

                {/* =====================
                    IMAGEN
                ===================== */}

                <View
                  style={
                    styles.imageContainer
                  }
                >

                  {image ? (

                    <Image
                      source={{
                        uri: image.startsWith(
                          "http"
                        )
                          ? image
                          : `${API_URL}${image}`,
                      }}
                      style={styles.image}
                    />

                  ) : (

                    <View
                      style={
                        styles.imagePlaceholder
                      }
                    >

                      <Ionicons
                        name="calendar-outline"
                        size={42}
                        color="#555"
                      />

                    </View>

                  )}


                  {/* TIPO */}

                  {event.event_type_name && (

                    <View
                      style={
                        styles.typeBadge
                      }
                    >

                      <Text
                        style={
                          styles.typeText
                        }
                      >
                        {event.event_type_name}
                      </Text>

                    </View>

                  )}

                </View>


                {/* =====================
                    INFORMACIÓN
                ===================== */}

                <View
                  style={styles.info}
                >

                  <Text
                    style={styles.name}
                    numberOfLines={2}
                  >
                    {event.name}
                  </Text>


                  {/* FECHA */}

                  {event.start_date && (

                    <View
                      style={styles.infoRow}
                    >

                      <Ionicons
                        name="calendar-outline"
                        size={14}
                        color={
                          ACCENT_COLOR
                        }
                      />

                      <Text
                        style={
                          styles.infoText
                        }
                        numberOfLines={1}
                      >
                        {formatDate(
                          event.start_date
                        )}

                      </Text>

                    </View>

                  )}


                  {/* HORA */}

                  {event.start_time && (

                    <View
                      style={styles.infoRow}
                    >

                      <Ionicons
                        name="time-outline"
                        size={14}
                        color={
                          ACCENT_COLOR
                        }
                      />

                      <Text
                        style={
                          styles.infoText
                        }
                      >
                        {formatTime(
                          event.start_time
                        )}
                      </Text>

                    </View>

                  )}


                  {/* ESTABLECIMIENTO */}

                  {event.store_name && (

                    <View
                      style={styles.infoRow}
                    >

                      <Ionicons
                        name="location-outline"
                        size={14}
                        color={
                          "#777"
                        }
                      />

                      <Text
                        style={
                          styles.location
                        }
                        numberOfLines={1}
                      >
                        {event.store_name}
                      </Text>

                    </View>

                  )}

                </View>

              </TouchableOpacity>

            );

          }
        )}

      </ScrollView>

    </View>

  );

}


// =====================================================
// FORMATOS
// =====================================================

function formatDate(
  date
) {

  if (!date) {
    return "Fecha por confirmar";
  }

  try {

    const parsed =
      new Date(date);


    if (
      Number.isNaN(
        parsed.getTime()
      )
    ) {
      return "Fecha por confirmar";
    }


    return parsed.toLocaleDateString(
      "es-CO",
      {
        day: "numeric",
        month: "short",
        timeZone: "America/Bogota",
      }
    );

  } catch {

    return "Fecha por confirmar";

  }

}


function formatTime(
  time
) {

  if (!time) {
    return "";
  }


  const parts =
    String(time).split(":");


  if (
    parts.length < 2
  ) {

    return time;

  }


  let hour =
    Number(parts[0]);

  const minutes =
    parts[1];


  const period =
    hour >= 12
      ? "PM"
      : "AM";


  hour =
    hour % 12 || 12;


  return `${hour}:${minutes} ${period}`;

}


// =====================================================
// STYLES
// =====================================================

const styles =
  StyleSheet.create({

    container: {
      marginTop: 34,
    },


    loadingContainer: {
      marginTop: 30,

      height: 40,

      alignItems: "center",

      justifyContent:
        "center",
    },


    header: {
      flexDirection: "row",

      alignItems: "flex-end",

      justifyContent:
        "space-between",

      marginBottom: 16,
    },


    title: {
      color: "#FFFFFF",

      fontSize: 22,

      fontWeight: "700",
    },


    subtitle: {
      color: "#777",

      fontSize: 13,

      marginTop: 4,
    },


    seeAll: {
      color: ACCENT_COLOR,

      fontSize: 14,

      fontWeight: "600",
    },


    scrollContent: {
      paddingRight: 20,
    },


    card: {
      width: 245,

      backgroundColor:
        "#171717",

      borderRadius: 18,

      marginRight: 14,

      overflow: "hidden",

      borderWidth: 1,

      borderColor:
        "rgba(255,255,255,0.06)",
    },


    imageContainer: {
      height: 150,

      position: "relative",

      backgroundColor:
        "#111",
    },


    image: {
      width: "100%",

      height: "100%",
    },


    imagePlaceholder: {
      flex: 1,

      alignItems: "center",

      justifyContent:
        "center",

      backgroundColor:
        "#111",
    },


    typeBadge: {
      position: "absolute",

      left: 10,

      bottom: 10,

      backgroundColor:
        "rgba(13,13,13,0.88)",

      paddingHorizontal: 10,

      paddingVertical: 5,

      borderRadius: 10,
    },


    typeText: {
      color: "#FFFFFF",

      fontSize: 11,

      fontWeight: "700",
    },


    info: {
      padding: 14,
    },


    name: {
      color: "#FFFFFF",

      fontSize: 17,

      fontWeight: "700",

      lineHeight: 21,

      marginBottom: 10,
    },


    infoRow: {
      flexDirection: "row",

      alignItems: "center",

      gap: 6,

      marginTop: 5,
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


    createEventButton: {
      backgroundColor: "rgba(124,58,237,0.12)",

      borderRadius: 16,

      borderWidth: 1,

      borderColor: "#7C3AED",

      paddingVertical: 16,

      paddingHorizontal: 18,

      marginBottom: 16,
    },

    createEventButtonText: {
      color: "#FFFFFF",

      fontSize: 15,

      fontWeight: "700",
    },

    createEventButtonSubtitle: {
      color: "#A1A1AA",

      fontSize: 13,

      marginTop: 4,
    },

  });