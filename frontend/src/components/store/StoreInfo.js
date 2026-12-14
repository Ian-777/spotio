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

const INITIAL_VISIBLE_SUBS = 4;

export default function StoreInfo({
  store,
}) {
  const [expanded, setExpanded] = useState(false);
  const [subsExpanded, setSubsExpanded] = useState(false);

  const description = store?.description?.trim();
  const isLongDescription = description && description.length > 140;

  const subcategories =
    Array.isArray(store?.subcategories) && store.subcategories.length > 0
      ? store.subcategories
          .map((sub) => (typeof sub === "string" ? sub : sub.name))
          .filter(Boolean)
      : store?.subcategory_name
      ? [store.subcategory_name]
      : [];

  const hasMoreSubs = subcategories.length > INITIAL_VISIBLE_SUBS;
  const visibleSubs = subsExpanded
    ? subcategories
    : subcategories.slice(0, INITIAL_VISIBLE_SUBS);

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

        {subcategories.length > 0 && (
          <>
            <View style={styles.divider} />

            <View style={styles.specialtiesBlock}>
              <Text style={styles.specialtiesLabel}>
                Especialidades
              </Text>

              <View style={styles.subChipsRow}>
                {visibleSubs.map((subName, idx) => (
                  <View key={`${subName}-${idx}`} style={styles.subChip}>
                    <Text style={styles.subChipText}>{subName}</Text>
                  </View>
                ))}

                {hasMoreSubs && (
                  <TouchableOpacity
                    style={styles.subToggleChip}
                    activeOpacity={0.8}
                    onPress={() => setSubsExpanded((prev) => !prev)}
                  >
                    <Text style={styles.subToggleText}>
                      {subsExpanded
                        ? "Ver menos"
                        : `+${subcategories.length - INITIAL_VISIBLE_SUBS} más`}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </>
        )}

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

  specialtiesBlock: {
    gap: 8,
  },

  specialtiesLabel: {
    color: "#A1A1AA",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },

  subChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },

  subChip: {
    backgroundColor: "rgba(124,58,237,0.12)",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.28)",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  subChipText: {
    color: "#E4E4E7",
    fontSize: 12,
    fontWeight: "600",
  },

  subToggleChip: {
    backgroundColor: "#27272A",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  subToggleText: {
    color: "#C4B5FD",
    fontSize: 12,
    fontWeight: "700",
  },
});