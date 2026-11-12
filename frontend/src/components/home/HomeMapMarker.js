import React from "react";
import {
  View,
  StyleSheet,
} from "react-native";
import {
  Marker,
} from "react-native-maps";
import {
  Ionicons,
} from "@expo/vector-icons";
import {
  getCategoryIcon,
} from "../../constants/categoryIcons";

export default function HomeMapMarker({
  store,
  onPress,
}) {
  const latitude = Number(store.latitude);
  const longitude = Number(store.longitude);

  // =========================
  // VALIDAR COORDENADAS
  // =========================
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    (latitude === 0 && longitude === 0)
  ) {
    return null;
  }

  // Pin dorado exclusivo para el plan más alto (plan_id === 3) o destacado vigente
  const isGoldPlan =
    Number(store.plan_id) === 3 || store.is_featured === true;

  return (
    <Marker
      coordinate={{
        latitude,
        longitude,
      }}
      zIndex={isGoldPlan ? 10 : 1}
      onPress={() => onPress(store)}
    >
      <View style={styles.marker}>
        <View
          style={[
            styles.markerBadge,
            isGoldPlan && styles.goldMarkerBadge,
          ]}
        >
          <Ionicons
            name={getCategoryIcon(store.category_name)}
            size={isGoldPlan ? 22 : 20}
            color={isGoldPlan ? "#18181B" : "#FFFFFF"}
          />
        </View>

        <View
          style={[
            styles.markerTail,
            isGoldPlan && styles.goldMarkerTail,
          ]}
        />
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  marker: {
    alignItems: "center",
    justifyContent: "center",
  },
  markerBadge: {
    width: 32,
    height: 32,
    borderRadius: 18,
    backgroundColor: "#7C3AED",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  goldMarkerBadge: {
    width: 33,
    height: 33,
    borderRadius: 21,
    backgroundColor: "#dc9720",
    borderWidth: 2.5,
    borderColor: "#FEF08A",
    elevation: 10,
    shadowColor: "#F59E0B",
    shadowOpacity: 0.65,
    shadowRadius: 6,
  },
  markerTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: "#7C3AED",
    marginTop: -2,
  },
  goldMarkerTail: {
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 9,
    borderTopColor: "#F59E0B",
  },
});