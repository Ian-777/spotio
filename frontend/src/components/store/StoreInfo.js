import React, { useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

import {
  Ionicons,
  MaterialIcons,
} from "@expo/vector-icons";

export default function StoreInfo({
  store,
}) {
  const [expanded, setExpanded] = useState(false);

  const description = store?.description?.trim();
  const isLongDescription = description && description.length > 140;

  const zoneParts = [
    store?.neighborhood_name,
    store?.locality_name,
    store?.city_name,
  ].filter(Boolean);

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>
        Acerca del lugar
      </Text>

      <View style={styles.card}>
        {/* DESCRIPCIÓN */}
        <View style={styles.block}>
          <Text
            style={styles.descriptionText}
            numberOfLines={expanded ? undefined : 3}
          >
            {description ||
              "Este establecimiento aún no tiene descripción."}
          </Text>

          {isLongDescription && (
            <TouchableOpacity
              style={styles.moreButton}
              activeOpacity={0.75}
              onPress={() => setExpanded((prev) => !prev)}
            >
              <Text style={styles.moreText}>
                {expanded ? "Ver menos" : "Leer más"}
              </Text>
              <Ionicons
                name={expanded ? "chevron-up" : "chevron-down"}
                size={14}
                color="#A78BFA"
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.divider} />

        {/* DIRECCIÓN Y ZONA */}
        <View style={styles.locationRow}>
          <View style={styles.iconCircle}>
            <MaterialIcons
              name="place"
              size={20}
              color="#A78BFA"
            />
          </View>

          <View style={styles.locationDetails}>
            <Text style={styles.addressPrimary}>
              {store?.address || "Dirección no especificada"}
            </Text>

            {store?.address_complement ? (
              <Text style={styles.addressComplement}>
                {store.address_complement}
              </Text>
            ) : null}

            {zoneParts.length > 0 && (
              <Text style={styles.zoneText}>
                {zoneParts.join(" · ")}
              </Text>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 14,
  },

  card: {
    backgroundColor: "#161618",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },

  block: {
    marginBottom: 2,
  },

  descriptionText: {
    color: "#E4E4E7",
    fontSize: 15,
    lineHeight: 22,
  },

  moreButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    marginTop: 8,
    gap: 4,
  },

  moreText: {
    color: "#A78BFA",
    fontSize: 13,
    fontWeight: "700",
  },

  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.07)",
    marginVertical: 15,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(124,58,237,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    marginTop: 2,
  },

  locationDetails: {
    flex: 1,
  },

  addressPrimary: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 21,
  },

  addressComplement: {
    color: "#C4B5FD",
    fontSize: 13,
    fontWeight: "500",
    marginTop: 3,
    lineHeight: 18,
  },

  zoneText: {
    color: "#A1A1AA",
    fontSize: 13,
    marginTop: 4,
  },
});