import React from "react";

import {
  View,
  Text,
  StyleSheet,
} from "react-native";

import {
  Ionicons,
  MaterialIcons,
} from "@expo/vector-icons";

import useStoreDistance from "../../hooks/useStoreDistance";

export default function StoreQuickStatus({
  store,
}) {
  const distanceInfo = useStoreDistance(store);
  const status = store?.status;
  const priceLabel = store?.price_label;

  if (!status && !distanceInfo && !priceLabel) {
    return null;
  }

  return (
    <View style={styles.container}>
      {status && (
        <View
          style={[
            styles.pill,
            status.is_open ? styles.pillOpen : styles.pillClosed,
          ]}
        >
          <View
            style={[
              styles.dot,
              {
                backgroundColor: status.is_open
                  ? "#22C55E"
                  : "#F59E0B",
              },
            ]}
          />
          <Text
            style={[
              styles.pillText,
              {
                color: status.is_open ? "#4ADE80" : "#FBBF24",
              },
            ]}
          >
            {status.label}
            {status.closes_in
              ? ` · Cierra en ${status.closes_in}`
              : status.opens_in
              ? ` · Abre en ${status.opens_in}`
              : ""}
          </Text>
        </View>
      )}

      {distanceInfo && (
        <View style={styles.pill}>
          <MaterialIcons
            name="near-me"
            size={14}
            color="#A78BFA"
          />
          <Text style={styles.pillText}>
            A {distanceInfo.distanceText}
          </Text>
        </View>
      )}

      {priceLabel && (
        <View style={styles.pill}>
          <Ionicons
            name="pricetag-outline"
            size={13}
            color="#34D399"
          />
          <Text style={[styles.pillText, { color: "#6EE7B7" }]}>
            {priceLabel}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 22,
  },

  pill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#17171A",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 6,
  },

  pillOpen: {
    backgroundColor: "rgba(34,197,94,0.1)",
    borderColor: "rgba(34,197,94,0.35)",
  },

  pillClosed: {
    backgroundColor: "rgba(245,158,11,0.1)",
    borderColor: "rgba(245,158,11,0.35)",
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  pillText: {
    color: "#E4E4E7",
    fontSize: 12,
    fontWeight: "600",
  },
});