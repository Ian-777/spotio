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

import * as Location from "expo-location";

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


        if (Array.isArray(data)) {
          let sorted = data;

          try {
            const { status } =
              await Location.getForegroundPermissionsAsync();

            const finalStatus =
              status === "granted"
                ? status
                : (await Location.requestForegroundPermissionsAsync()).status;

            if (finalStatus === "granted") {
              const loc =
                (await Location.getLastKnownPositionAsync()) ||
                (await Location.getCurrentPositionAsync({
                  accuracy: Location.Accuracy.Balanced,
                }));

              if (loc?.coords) {
                const { latitude: userLat, longitude: userLng } = loc.coords;

                sorted = data
                  .map((ev) => {
                    const lat = Number(ev.latitude ?? ev.store_latitude);
                    const lng = Number(ev.longitude ?? ev.store_longitude);
                    const hasCoords =
                      !Number.isNaN(lat) &&
                      !Number.isNaN(lng) &&
                      lat !== 0 &&
                      lng !== 0;

                    return {
                      ...ev,
                      distance_km: hasCoords
                        ? getDistanceKm(userLat, userLng, lat, lng)
                        : null,
                    };
                  })
                  .sort((a, b) => {
                    if (a.distance_km === null && b.distance_km === null) {
                      return 0;
                    }
                    if (a.distance_km === null) return 1;
                    if (b.distance_km === null) return -1;
                    return a.distance_km - b.distance_km;
                  });
              }
            }
          } catch (locError) {
            console.log("EVENTS LOCATION SKIP:", locError);
          }

          setEvents(sorted);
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


  const renderCreateEventBanner = (extraStyle) => (
    <TouchableOpacity
      style={[styles.createEventBanner, extraStyle]}
      activeOpacity={0.88}
      onPress={() => navigation?.navigate("CreateEvent")}
    >
      <View style={styles.createIconBox}>
        <Ionicons name="sparkles" size={22} color="#C4B5FD" />
      </View>

      <View style={styles.createTextColumn}>
        <Text style={styles.createEyebrow}>PLANES Y TOQUES</Text>
        <Text style={styles.createEventTitle}>
          Crea tu propio evento
        </Text>
        <Text style={styles.createEventSubtitle} numberOfLines={2}>
          Organiza algo espontáneo y publícalo en el mapa
        </Text>
      </View>

      <View style={styles.createActionPill}>
        <Ionicons name="add" size={18} color="#FFFFFF" />
        <Text style={styles.createActionText}>Crear</Text>
      </View>
    </TouchableOpacity>
  );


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
              Sé el primero en armar un plan cerca de ti
            </Text>

          </View>

        </View>

        {renderCreateEventBanner()}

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

                  {(event.recurrence_days?.length > 0 || event.start_date) && (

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
                        {formatEventSchedule(event)}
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
                        {event.distance_km !== null &&
                        event.distance_km !== undefined
                          ? ` · ${formatDistance(event.distance_km)}`
                          : ""}
                      </Text>

                    </View>

                  )}

                </View>

              </TouchableOpacity>

            );

          }
        )}

      </ScrollView>

      {renderCreateEventBanner({ marginTop: 18 })}

    </View>

  );

}


// =====================================================
// FORMATOS
// =====================================================

const DAY_LABELS = {
  0: "Dom",
  1: "Lun",
  2: "Mar",
  3: "Mié",
  4: "Jue",
  5: "Vie",
  6: "Sáb",
};

function formatEventSchedule(event) {
  if (Array.isArray(event.recurrence_days) && event.recurrence_days.length > 0) {
    const days = event.recurrence_days
      .map((d) => DAY_LABELS[Number(d)])
      .filter(Boolean);

    if (days.length > 0) {
      return `Cada ${days.join(", ")}`;
    }
  }

  return formatDate(event.start_date);
}

function formatDate(date) {
  if (!date) {
    return "Fecha por confirmar";
  }

  try {
    const raw = String(date).trim();

    // Evita el desfase UTC-5 cuando viene como "YYYY-MM-DD" o "YYYY-MM-DDT00:00:00.000Z"
    const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      const [, year, month, day] = match;
      const localDate = new Date(Number(year), Number(month) - 1, Number(day));
      return localDate.toLocaleDateString("es-CO", {
        day: "numeric",
        month: "short",
      });
    }

    const parsed = new Date(raw);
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

function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function formatDistance(km) {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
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


    createEventBanner: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#16161C",
      borderRadius: 18,
      borderWidth: 1,
      borderColor: "rgba(124, 58, 237, 0.45)",
      paddingVertical: 8,
      paddingHorizontal: 14,
      gap: 12,
    },

    createIconBox: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: "rgba(124, 58, 237, 0.18)",
      borderWidth: 1,
      borderColor: "rgba(167, 139, 250, 0.3)",
      alignItems: "center",
      justifyContent: "center",
    },

    createTextColumn: {
      flex: 1,
    },

    createEyebrow: {
      color: "#A78BFA",
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 0.8,
      marginBottom: 2,
    },

    createEventTitle: {
      color: "#FFFFFF",
      fontSize: 15,
      fontWeight: "700",
    },

    createEventSubtitle: {
      color: "#A1A1AA",
      fontSize: 12,
      lineHeight: 16,
      marginTop: 2,
    },

    createActionPill: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: ACCENT_COLOR,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 12,
      gap: 3,
    },

    createActionText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "700",
    },

  });