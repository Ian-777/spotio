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

  const latitude =
    Number(store.latitude);

  const longitude =
    Number(store.longitude);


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


  return (

    <Marker
      coordinate={{
        latitude,
        longitude,
      }}

      onPress={() =>
        onPress(store)
      }
    >

            <View style={styles.marker}>

        <View style={styles.markerBadge}>

          <Ionicons
            name={getCategoryIcon(store.category_name)}
            size={20}
            color="#FFFFFF"
          />

        </View>

        <View style={styles.markerTail} />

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

});