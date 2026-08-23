import React, {
  useState,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import MapView from "react-native-maps";

import {
  Ionicons,
} from "@expo/vector-icons";

import HomeMapMarker
  from "./HomeMapMarker";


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


  // =========================
  // SIN UBICACIÓN
  // =========================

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

        showsUserLocation={true}

        showsMyLocationButton={false}

        showsCompass={false}

        toolbarEnabled={false}

        onPress={() =>
          setSelectedStore(null)
        }

      >


        {/* =========================
            MARCADORES
        ========================= */}

        {stores.map((store) => {

          const latitude =
            Number(store.latitude);

          const longitude =
            Number(store.longitude);


          console.log(
            "📍 MARKER:",
            {
              store_id:
                store.store_id,

              name:
                store.name,

              latitude,

              longitude,
            }
          );


          // =========================
          // VALIDAR COORDENADAS
          // =========================

          if (
            !Number.isFinite(
              latitude
            ) ||

            !Number.isFinite(
              longitude
            ) ||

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
                setSelectedStore(store)
              }

            />

          );

        })}

      </MapView>


      {/* =========================
          TARJETA DEL ESTABLECIMIENTO
      ========================= */}

      {selectedStore && (

        <TouchableOpacity

          style={styles.storeCard}

          activeOpacity={0.92}

          onPress={() =>
            onStorePress(
              selectedStore.store_id
            )
          }

        >

          <View
            style={styles.storeCardContent}
          >


            {/* =========================
                INFORMACIÓN
            ========================= */}

            <View
              style={styles.storeCardInfo}
            >

              <Text
                style={styles.storeName}
                numberOfLines={1}
              >

                {selectedStore.name}

              </Text>


              {selectedStore.category_name && (

                <Text
                  style={styles.storeCategory}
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


            {/* =========================
                FLECHA
            ========================= */}

            <View
              style={styles.arrowContainer}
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

  // =========================
  // CONTENEDOR
  // =========================

  container: {

    height: 540,

    position: "relative",

  },


  // =========================
  // MAPA
  // =========================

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
      "rgba(20,20,20,0.96)",

    borderRadius: 18,

    borderWidth: 1,

    borderColor:
      "rgba(124,58,237,0.35)",

    padding: 16,

    elevation: 8,

    shadowColor: "#000",

    shadowOffset: {

      width: 0,

      height: 4,

    },

    shadowOpacity: 0.3,

    shadowRadius: 8,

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

    color: "#A1A1AA",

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

    width: 38,

    height: 38,

    borderRadius: 19,

    backgroundColor:
      "#7C3AED",

    alignItems: "center",

    justifyContent: "center",

  },


  // =========================
  // BOTÓN UBICACIÓN
  // =========================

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