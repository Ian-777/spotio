import React, {
  useState,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";

import MapView, {
  Marker,
} from "react-native-maps";

import {
  Ionicons,
} from "@expo/vector-icons";

import HomeMapMarker
  from "./HomeMapMarker";

import mapDarkStyle
  from "../../styles/mapDarkStyle";

import { LinearGradient } from "expo-linear-gradient";


export default function HomeMap({
  location,
  stores = [],
  onRefreshLocation,
  onStorePress,
}) {

  const [
    selectedStore,
    setSelectedStore,
  ] = useState(null);


  if (!location) {
    return null;
  }


  return (

    <View style={styles.container}>


      {/* =========================
          MAPA
      ========================= */}

      <MapView

        style={styles.map}

        customMapStyle={
          mapDarkStyle
        }

        initialRegion={{
          latitude:
            location.latitude,

          longitude:
            location.longitude,

          latitudeDelta:
            0.025,

          longitudeDelta:
            0.025,
        }}

        showsUserLocation={false}

        showsMyLocationButton={false}

        showsCompass={false}

        toolbarEnabled={false}

        onPress={() =>
          setSelectedStore(null)
        }

      >


        {/* =========================
            MI UBICACIÓN — SPOTIO
        ========================= */}
        <Marker
          coordinate={{
            latitude: Number(location.latitude),
            longitude: Number(location.longitude),
          }}
          anchor={{
            x: 0.5,
            y: 0.5,
          }}
          image={require("../../../assets/spotio-map-marker.png")}
        />

        {/* =========================
            MARCADORES
        ========================= */}

        {stores.map((store) => {

          const latitude =
            Number(store.latitude);

          const longitude =
            Number(store.longitude);


          console.log(
            "📌 RENDER MARKER:",
            store.store_id,
            store.name,
            latitude,
            longitude
          );


          if (

            !Number.isFinite(
              latitude
            )

            ||

            !Number.isFinite(
              longitude
            )

            ||

            (
              latitude === 0 &&
              longitude === 0
            )

          ) {

            console.log(
              "⚠️ MARKER OMITIDO:",
              store.store_id,
              store.name,
              latitude,
              longitude
            );

            return null;

          }


          return (

            <HomeMapMarker

              key={
                `store-marker-${store.store_id}`
              }

              store={{
                ...store,

                latitude,

                longitude,
              }}

              onPress={() =>
                setSelectedStore(
                  store
                )
              }

            />

          );

        })}

      </MapView>

      <LinearGradient
        colors={[
          "transparent",
          "rgba(13,13,13,0.35)",
          "#0D0D0D",
        ]}
        locations={[0, 0.45, 1]}
        style={styles.bottomGradient}
      />


      {/* =========================
          TARJETA
      ========================= */}

      {selectedStore && (

        <TouchableOpacity

          style={styles.storeCard}

          activeOpacity={0.92}

          onPress={() =>
            onStorePress(
              selectedStore
            )
          }

        >

          <View
            style={
              styles.storeCardContent
            }
          >

            <View
              style={
                styles.storeCardInfo
              }
            >

              <Text
                style={styles.storeName}
                numberOfLines={1}
              >
                {selectedStore.name}
              </Text>


              {selectedStore.category_name && (

                <Text
                  style={
                    styles.storeCategory
                  }
                  numberOfLines={1}
                >

                  {selectedStore.category_name}

                  {selectedStore.locality_name
                    ? ` · ${selectedStore.locality_name}`
                    : ""}

                </Text>

              )}


              {selectedStore.average_rating && (

                <Text
                  style={styles.storeRating}
                >

                  ★ {
                    selectedStore.average_rating
                  }

                </Text>

              )}

            </View>


            <View
              style={
                styles.arrowContainer
              }
            >

              <Ionicons

                name="chevron-forward"

                size={22}

                color="#FFFFFF"

              />

            </View>

          </View>

        </TouchableOpacity>

      )}


      {/* =========================
          BOTÓN UBICACIÓN
      ========================= */}

      <TouchableOpacity

        style={styles.locationButton}

        activeOpacity={0.85}

        onPress={
          onRefreshLocation
        }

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


  // =========================
  // TARJETA
  // =========================

  storeCard: {

    position: "absolute",

    left: 16,

    right: 16,

    bottom: 20,

    backgroundColor:
      "rgba(15,15,20,0.97)",

    borderRadius: 18,

    borderWidth: 1,

    borderColor:
      "rgba(124,58,237,0.45)",

    padding: 16,

    elevation: 10,

    shadowColor: "#000",

    shadowOffset: {

      width: 0,

      height: 5,

    },

    shadowOpacity: 0.4,

    shadowRadius: 10,

  },


  storeCardContent: {

    flexDirection: "row",

    alignItems: "center",

    justifyContent:
      "space-between",

  },


  storeCardInfo: {

    flex: 1,

    paddingRight: 12,

  },


  storeName: {

    color: "#FFFFFF",

    fontSize: 18,

    fontWeight: "700",

  },


  storeCategory: {

    color: "#B4B4BD",

    fontSize: 14,

    marginTop: 5,

  },


  storeRating: {

    color: "#FBBF24",

    fontSize: 14,

    marginTop: 6,

    fontWeight: "600",

  },


  arrowContainer: {

    width: 40,

    height: 40,

    borderRadius: 20,

    backgroundColor:
      "#7C3AED",

    alignItems: "center",

    justifyContent: "center",

  },


  // =========================
  // UBICACIÓN
  // =========================

  locationButton: {

    position: "absolute",

    right: 18,

    bottom: 25,

    width: 48,

    height: 48,

    borderRadius: 24,

    backgroundColor:
      "rgba(13,13,13,0.94)",

    alignItems: "center",

    justifyContent: "center",

    borderWidth: 1,

    borderColor:
      "rgba(124,58,237,0.35)",

  },

  bottomGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 150,
  },



});