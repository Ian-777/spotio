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
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { useFocusEffect } from "@react-navigation/native";

import { Ionicons } from "@expo/vector-icons";

import API_URL from "../config/api";

import { AuthContext } from "../context/AuthContext";

import { getArchivedEvents } from "../services/eventsService";

import {
  formatEventDate,
  formatEventTime,
} from "../utils/eventFormat";

const ACCENT_COLOR = "#7C3AED";

export default function ArchivedEventsScreen({ navigation }) {

  const { userToken } = useContext(AuthContext);

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadEvents = useCallback(async () => {

    try {

      setLoading(true);

      const data = await getArchivedEvents(userToken);

      setEvents(Array.isArray(data) ? data : []);

    } catch (error) {

      console.log("ERROR LOAD ARCHIVED EVENTS:", error);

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

  function renderEvent({ item }) {

    const imageUrl =
      item.image_url && item.image_url.startsWith("http")
        ? item.image_url
        : item.image_url
        ? `${API_URL}${item.image_url}`
        : null;

    return (

      <View style={styles.card}>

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
                size={34}
                color="#555"
              />

            </View>

          )}

        </View>

        <View style={styles.info}>

          <Text style={styles.name} numberOfLines={2}>
            {item.name}
          </Text>

          <Text style={styles.infoText} numberOfLines={1}>
            {formatEventDate(item.start_date)}
            {item.start_time
              ? ` · ${formatEventTime(item.start_time)}`
              : ""}
          </Text>

          <Text style={styles.storeText} numberOfLines={1}>
            {item.store_name || "Sin establecimiento"}
          </Text>

                    <View style={styles.badge}>

            <Text style={styles.badgeText}>
              Archivado
            </Text>

          </View>

          <TouchableOpacity
            style={styles.republishButton}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate("RepublishEvent", {
                event: item,
              })
            }
          >

            <Text style={styles.republishText}>
              Republicar
            </Text>

          </TouchableOpacity>

        </View>

      </View>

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

    <SafeAreaView style={styles.container} edges={["bottom"]}>

      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

      <FlatList
        data={events}
        keyExtractor={(item) => String(item.event_id)}
        renderItem={renderEvent}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No tienes eventos archivados.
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
    width: 100,
    height: 110,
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
    fontSize: 15,
    fontWeight: "700",
  },

  infoText: {
    color: "#AAAAAA",
    fontSize: 12,
    marginTop: 5,
  },

  storeText: {
    color: "#777",
    fontSize: 12,
    marginTop: 3,
  },

  badge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(124,58,237,0.15)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 8,
  },

    badgeText: {
    color: ACCENT_COLOR,
    fontSize: 11,
    fontWeight: "700",
  },

  republishButton: {
    alignSelf: "flex-start",
    backgroundColor: ACCENT_COLOR,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginTop: 10,
  },

  republishText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

});