import React from "react";

import {
  View,
  Text,
  StyleSheet,
} from "react-native";

import {
  Marker,
  Callout,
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

    console.log(
      "⚠️ MARKER OMITIDO:",
      store.store_id,
      store.name,
      store.latitude,
      store.longitude
    );

    return null;
  }


  // =========================
  // MARCADOR
  // =========================

  return (

    <Marker
      coordinate={{
        latitude,
        longitude,
      }}

      onCalloutPress={onPress}
    >

      <View style={styles.marker}>

        <Ionicons
          name="location"
          size={38}
          color="#7C3AED"
        />

      </View>


      {/* =========================
          INFORMACIÓN DEL LUGAR
      ========================= */}

      <Callout>

        <View style={styles.callout}>

          <Text style={styles.name}>
            {store.name}
          </Text>


          {store.category_name && (

            <Text style={styles.category}>
              {store.category_name}
            </Text>

          )}


          {store.locality_name && (

            <Text style={styles.location}>
              {store.locality_name}
            </Text>

          )}

        </View>

      </Callout>

    </Marker>

  );
}


const styles = StyleSheet.create({

  marker: {

    alignItems: "center",

    justifyContent: "center",

  },


  callout: {

    width: 170,

    padding: 10,

  },


  name: {

    color: "#111",

    fontSize: 15,

    fontWeight: "bold",

  },


  category: {

    color: "#555",

    fontSize: 13,

    marginTop: 4,

  },


  location: {

    color: "#777",

    fontSize: 12,

    marginTop: 3,

  },

});