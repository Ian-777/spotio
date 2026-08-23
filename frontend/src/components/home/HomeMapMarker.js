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

        <Ionicons
          name="location"
          size={38}
          color="#7C3AED"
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

});