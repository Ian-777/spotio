import React from "react";

import {
  View,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import MapView from "react-native-maps";

import {
  Ionicons,
} from "@expo/vector-icons";

import HomeMapMarker from "./HomeMapMarker";


export default function HomeMap({
  location,
  stores = [],
  onRefreshLocation,
  onStorePress,
}) {

  if (!location) {
    return null;
  }


  return (
    <View style={styles.container}>

      <MapView
        style={styles.map}

        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,

          latitudeDelta: 0.025,
          longitudeDelta: 0.025,
        }}

        showsUserLocation={true}

        showsMyLocationButton={false}

        showsCompass={false}

        toolbarEnabled={false}
      >

        {stores.map((store) => {

          const latitude = Number(store.latitude);
          const longitude = Number(store.longitude);

          console.log("📍 MARKER:", {
            store_id: store.store_id,
            name: store.name,
            latitude,
            longitude,
          });

          if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude)
          ) {
            console.log(
              "⚠️ MARKER INVALID COORDINATES:",
              store.store_id,
              store.name
            );

            return null;
          }

          return (
            <HomeMapMarker
              key={`store-marker-${store.store_id}`}
              store={{
                ...store,
                latitude,
                longitude,
              }}
              onPress={() =>
                onStorePress(
                  store.store_id
                )
              }
            />
          );

        })}

      </MapView>


      <TouchableOpacity
        style={styles.locationButton}
        activeOpacity={0.85}
        onPress={onRefreshLocation}
      >

        <Ionicons
          name="navigate"
          size={21}
          color="#FFFFFF"
        />

      </TouchableOpacity>

    </View>
  );
}


const styles = StyleSheet.create({

  container: {
    height: 540,
    position: "relative",
  },

  map: {
    width: "100%",
    height: "100%",
  },

  locationButton: {
    position: "absolute",

    right: 18,
    bottom: 25,

    width: 48,
    height: 48,

    borderRadius: 24,

    backgroundColor:
      "rgba(13,13,13,0.92)",

    alignItems: "center",
    justifyContent: "center",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.12)",
  },

});