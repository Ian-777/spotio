import React, {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Animated,
  ScrollView,
  Pressable,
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

import {
  CATEGORY_ICONS,
} from "../../constants/categoryIcons";

const CATEGORY_LIST = Object.entries(CATEGORY_ICONS).map(
  ([name, icon]) => ({ name, icon })
);


export default function HomeMap({
  location,
  stores = [],
  onRefreshLocation,
  onStorePress,
}) {

  const pulseAnim = useRef(
    new Animated.Value(0)
  ).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1400,
          useNativeDriver: true,
        }),

        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1400,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [pulseAnim]);

  const [
    selectedStore,
    setSelectedStore,
  ] = useState(null);

  const [
    showCategoryPanel,
    setShowCategoryPanel,
  ] = useState(false);

  const [
    selectedCategory,
    setSelectedCategory,
  ] = useState(null);

  function handleCategorySelect(categoryName) {

    setSelectedCategory((prev) =>
      prev === categoryName ? null : categoryName
    );

    setShowCategoryPanel(false);

  }

  const filteredStores = selectedCategory
    ? stores.filter((store) =>
      store.categories?.some(
        (category) => category.name === selectedCategory
      )
    )
    : stores;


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

        onPress={() => {
          setSelectedStore(null);
          setShowCategoryPanel(false);
        }}

      >


        {/* =========================
            MARCADORES
        ========================= */}

        {filteredStores.map((store) => {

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

        {/* =========================
            MI UBICACIÓN — SKODI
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
          zIndex={999}
          tracksViewChanges={true}
        >
          <View style={styles.myLocationMarker}>

            <Animated.View
              style={[
                styles.myLocationPulse,
                {
                  opacity: pulseAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.45, 0],
                  }),

                  transform: [
                    {
                      scale: pulseAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 2.0],
                      }),
                    },
                  ],
                },
              ]}
            />

            <View style={styles.myLocationIcon}>

              <Image
                source={require(
                  "../../../assets/spotio-map-marker.png"
                )}
                style={styles.myLocationImage}
              />

            </View>

          </View>
        </Marker>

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

          style={[
            styles.storeCard,
            (Number(selectedStore.plan_id) === 3 || selectedStore.is_featured) && {
              borderColor: "#F59E0B",
              borderWidth: 1.5,
            },
          ]}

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

              {(Number(selectedStore.plan_id) === 3 || selectedStore.is_featured) && (
                <Text
                  style={{
                    color: "#FBBF24",
                    fontSize: 11,
                    fontWeight: "800",
                    letterSpacing: 0.6,
                    marginBottom: 3,
                  }}
                >
                  ★ ESTABLECIMIENTO DESTACADO
                </Text>
              )}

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


      {/* =========================
          BOTÓN CATEGORÍAS
      ========================= */}

      <TouchableOpacity

        style={[
          styles.categoryButton,
          selectedCategory && styles.categoryButtonActive,
        ]}

        activeOpacity={0.85}

        onPress={() =>
          setShowCategoryPanel((prev) => !prev)
        }

      >

        <Ionicons

          name={
            selectedCategory
              ? CATEGORY_ICONS[selectedCategory]
              : "apps"
          }

          size={21}

          color="#FFFFFF"

        />

      </TouchableOpacity>


      {/* =========================
          PANEL DE CATEGORÍAS
      ========================= */}

      {showCategoryPanel && (
        <>
          <Pressable
            style={styles.backdrop}
            onPress={() => setShowCategoryPanel(false)}
          />

          <View style={styles.categoryPanel}>

          <ScrollView
            showsVerticalScrollIndicator={true}
            nestedScrollEnabled={true}
          >
            {CATEGORY_LIST.map((category) => {

              const isSelected =
                selectedCategory === category.name;

              return (

                <TouchableOpacity
                  key={category.name}
                  style={[
                    styles.categoryOption,
                    isSelected && styles.categoryOptionSelected,
                  ]}
                  activeOpacity={0.8}
                  onPress={() =>
                    handleCategorySelect(category.name)
                  }
                >

                  <Ionicons
                    name={category.icon}
                    size={15}
                    color={isSelected ? "#FFFFFF" : "#7C3AED"}
                  />

                  <Text
                    style={[
                      styles.categoryOptionText,
                      isSelected && styles.categoryOptionTextSelected,
                    ]}
                    numberOfLines={1}
                  >
                    {category.name}
                  </Text>

                </TouchableOpacity>

              );

            })}
          </ScrollView>

        </View>
        </>
      )}


    </View>

  );

}


const styles = StyleSheet.create({

  container: {

    height: 540,
    //paddingTop: 50,
    position: "relative",
    //backgroundColor: "#16161b",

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

  categoryButton: {

    position: "absolute",

    right: 18,

    bottom: 83,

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

  categoryButtonActive: {

    backgroundColor: "#7C3AED",

    borderColor: "#FFFFFF",

  },

  backdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 15,
  },

  categoryPanel: {
    position: "absolute",
    right: 18,
    bottom: 137,
    maxHeight: 205,
    width: 155,
    backgroundColor: "rgba(15,15,20,0.97)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(124,58,237,0.35)",
    paddingVertical: 4,
    overflow: "hidden",
    zIndex: 20,
    elevation: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },

  categoryOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },

  categoryOptionSelected: {
    backgroundColor: "rgba(124,58,237,0.25)",
  },

  categoryOptionText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    flexShrink: 1,
  },

  categoryOptionTextSelected: {

    color: "#FFFFFF",

    fontWeight: "700",

  },

  bottomGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 150,
  },

  // =========================
  // MI UBICACIÓN — SKODI
  // =========================

  myLocationMarker: {
    width: 32,
    height: 32,
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
    elevation: 20,
  },

  myLocationPulse: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 50,
    backgroundColor: "#7C3AED",
  },

  myLocationIcon: {
    width: 33,
    height: 33,
    borderRadius: 20,
    backgroundColor: "#0D0D0D",
    borderWidth: 2,
    borderColor: "#7C3AED",
    alignItems: "center",
    justifyContent: "center",

    elevation: 8,

    shadowColor: "#7C3AED",

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.55,
    shadowRadius: 7,
  },

  myLocationImage: {
    width: 35,
    height: 35,
    resizeMode: "contain",
  },

});