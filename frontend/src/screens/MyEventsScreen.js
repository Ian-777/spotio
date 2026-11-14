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

import { getMyEvents } from "../services/eventsService";

import {
  formatEventDate,
  formatEventSchedule,
  formatEventTime,
} from "../utils/eventFormat";

const ACCENT_COLOR = "#7C3AED";

const TABS = [
  { key: "pending", label: "Pendientes" },
  { key: "archived", label: "Archivados" },
];

export default function MyEventsScreen({ navigation }) {

  const { userToken } = useContext(AuthContext);

  const [activeTab, setActiveTab] = useState("pending");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {

      let cancelled = false;

      async function load() {

        try {

          setLoading(true);

          const data = await getMyEvents(userToken, activeTab);

          if (!cancelled) {
            setEvents(Array.isArray(data) ? data : []);
          }

        } catch (error) {

          console.log("ERROR LOAD MY EVENTS:", error);

          if (!cancelled) {
            setEvents([]);
          }

        } finally {

          if (!cancelled) {
            setLoading(false);
          }

        }

      }

      load();

      return () => {
        cancelled = true;
      };

    }, [activeTab, userToken])
  );

  function renderEvent({ item }) {

    const imageUrl =
      item.image_url && item.image_url.startsWith("http")
        ? item.image_url
        : item.image_url
          ? `${API_URL}${item.image_url}`
          : null;

    const isPending = activeTab === "pending";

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
            {formatEventSchedule(item)}
            {item.start_time
              ? ` · ${formatEventTime(item.start_time)}`
              : ""}
          </Text>

          <Text style={styles.storeText} numberOfLines={1}>
            {item.store_name || "Sin establecimiento"}
          </Text>

          <View style={styles.badge}>

            <Text style={styles.badgeText}>
              {isPending ? "En revisión" : "Archivado"}
            </Text>

          </View>

          <TouchableOpacity
            style={styles.actionButton}
            activeOpacity={0.85}
            onPress={() =>
              isPending
                ? navigation.navigate("EditEvent", {
                  eventId: item.event_id,
                })
                : navigation.navigate("RepublishEvent", {
                  event: item,
                })
            }
          >

            <Text style={styles.actionText}>
              {isPending ? "Editar" : "Republicar"}
            </Text>

          </TouchableOpacity>

        </View>

      </View>

    );

  }

  return (

    <SafeAreaView style={styles.container} edges={["bottom"]}>

      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

      <View style={styles.tabs}>

        {TABS.map((tab) => {

          const isActive = tab.key === activeTab;

          return (

            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tab,
                isActive && styles.tabActive,
              ]}
              onPress={() => setActiveTab(tab.key)}
            >

              <Text
                style={[
                  styles.tabText,
                  isActive && styles.tabTextActive,
                ]}
              >
                {tab.label}
              </Text>

            </TouchableOpacity>

          );

        })}

      </View>

      {loading ? (

        <View style={styles.centerContainer}>

          <ActivityIndicator
            size="large"
            color={ACCENT_COLOR}
          />

        </View>

      ) : (

        <FlatList
          data={events}
          keyExtractor={(item) => String(item.event_id)}
          renderItem={renderEvent}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {activeTab === "pending"
                ? "No tienes eventos pendientes de revisión."
                : "No tienes eventos archivados."}
            </Text>
          }
        />

      )}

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
    justifyContent: "center",
    alignItems: "center",
  },

  tabs: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },

  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#171717",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
  },

  tabActive: {
    backgroundColor: "rgba(124,58,237,0.15)",
    borderColor: ACCENT_COLOR,
  },

  tabText: {
    color: "#A1A1AA",
    fontSize: 13,
    fontWeight: "600",
  },

  tabTextActive: {
    color: ACCENT_COLOR,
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
    height: 130,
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

  actionButton: {
    alignSelf: "flex-start",
    backgroundColor: ACCENT_COLOR,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginTop: 10,
  },

  actionText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

});