import React from "react";

import {
  View,
  Text,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

function getTagIcon(tagName) {
  const lower = String(tagName || "").toLowerCase();

  if (lower.includes("wifi") || lower.includes("wi-fi")) return "wifi-outline";
  if (lower.includes("pet") || lower.includes("mascota")) return "paw-outline";
  if (lower.includes("parqueadero") || lower.includes("parking")) return "car-outline";
  if (lower.includes("terraza") || lower.includes("aire libre")) return "sunny-outline";
  if (lower.includes("música") || lower.includes("musica") || lower.includes("dj")) return "musical-notes-outline";
  if (lower.includes("domicilio") || lower.includes("delivery")) return "bicycle-outline";
  if (lower.includes("reserva")) return "calendar-outline";
  if (lower.includes("tarjeta") || lower.includes("datáfono") || lower.includes("datafono")) return "card-outline";
  if (lower.includes("familiar") || lower.includes("niño") || lower.includes("nino")) return "people-outline";
  if (lower.includes("accesib")) return "accessibility-outline";

  return "checkmark-circle-outline";
}

export default function StoreTags({
  store,
}) {
  if (!store?.tags || store.tags.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Características
      </Text>

      <View style={styles.tagsContainer}>
        {store.tags.map((tag, index) => (
          <View key={index} style={styles.tag}>
            <Ionicons
              name={getTagIcon(tag)}
              size={15}
              color="#A78BFA"
            />
            <Text style={styles.tagText}>
              {tag}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 14,
  },

  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  tag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#161618",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "rgba(124,58,237,0.32)",
    gap: 6,
  },

  tagText: {
    color: "#F4F4F5",
    fontSize: 13,
    fontWeight: "500",
  },
});