import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
} from "react-native";

import {
  Ionicons,
} from "@expo/vector-icons";

import API_URL from "../../config/api";

import {
  getDistance,
  formatDistance,
} from "../../utils/distance";


const ACCENT_COLOR = "#7C3AED";


export default function NearbyStoreSection({
  stores = [],
  userLocation,
  onStorePress,
  navigation,
}) {

  if (!stores.length || !userLocation) {
    return null;
  }


  const allValidStores =
    stores
      .filter((store) => {

        const latitude =
          Number(store.latitude);

        const longitude =
          Number(store.longitude);

        return (
          Number.isFinite(latitude) &&
          Number.isFinite(longitude)
        );

      })
      .map((store) => {

        const distance =
          getDistance(
            userLocation.latitude,
            userLocation.longitude,
            Number(store.latitude),
            Number(store.longitude)
          );

        return {
          ...store,
          distance,
        };

      })
      .sort(
        (a, b) =>
          a.distance - b.distance
      );

  const validStores =
    allValidStores.slice(0, 10);


  if (!validStores.length) {
    return null;
  }


  return (

    <View style={styles.container}>

      {/* =========================
          HEADER
      ========================= */}

      <View style={styles.header}>

        <View>

          <Text style={styles.title}>
            Cerca de ti
          </Text>

          <Text style={styles.subtitle}>
            Lugares que podrías disfrutar
          </Text>

        </View>


                <TouchableOpacity
          activeOpacity={0.7}
          onPress={() =>
            navigation?.navigate("StoreList", {
              title: "Cerca de ti",
              stores: allValidStores,
            })
          }
        >

          <Text style={styles.seeAll}>
            Ver todos
          </Text>

        </TouchableOpacity>

      </View>


      {/* =========================
          TARJETAS
      ========================= */}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={
          styles.scrollContent
        }
      >

        {validStores.map(
          (store) => {

            const image =
              store.images?.find(
                (img) =>
                  img.is_primary === true ||
                  img.image_type === "cover"
              )?.image_url ||
              store.images?.[0]?.image_url ||
              store.image_url ||
              null;

            const imageUrl =
              image && image.startsWith("http")
                ? image
                : image
                  ? `${API_URL}${image}`
                  : null;


            return (

              <TouchableOpacity
                key={`nearby-store-${store.store_id}`}
                style={styles.card}
                activeOpacity={0.9}
                onPress={() =>
                  onStorePress(store)
                }
              >

                {/* =====================
                    IMAGEN
                ===================== */}

                <View
                  style={styles.imageContainer}
                >

                  {image ? (

                    <Image
                      source={{
                        uri: imageUrl,
                      }}
                      style={styles.image}
                    />

                  ) : (

                    <View
                      style={styles.imagePlaceholder}
                    >

                      <Ionicons
                        name="storefront-outline"
                        size={42}
                        color="#555"
                      />

                    </View>

                  )}


                  {/* DISTANCIA */}

                  <View
                    style={styles.distanceBadge}
                  >

                    <Ionicons
                      name="location-outline"
                      size={13}
                      color="#FFFFFF"
                    />

                    <Text
                      style={styles.distanceText}
                    >
                      {formatDistance(
                        store.distance
                      )}
                    </Text>

                  </View>

                </View>


                {/* =====================
                    INFORMACIÓN
                ===================== */}

                <View
                  style={styles.info}
                >

                  <Text
                    style={styles.name}
                    numberOfLines={1}
                  >
                    {store.name}
                  </Text>


                  {store.category_name && (

                    <Text
                      style={styles.category}
                      numberOfLines={1}
                    >
                      {store.category_name}
                    </Text>

                  )}


                  <View
                    style={styles.bottomRow}
                  >

                    {store.average_rating && (

                      <View
                        style={styles.rating}
                      >

                        <Ionicons
                          name="star"
                          size={13}
                          color="#F5C542"
                        />

                        <Text
                          style={styles.ratingText}
                        >
                          {Number(
                            store.average_rating
                          ).toFixed(1)}
                        </Text>

                      </View>

                    )}


                    {store.locality_name && (

                      <Text
                        style={styles.location}
                        numberOfLines={1}
                      >
                        {store.locality_name}
                      </Text>

                    )}

                  </View>

                </View>

              </TouchableOpacity>

            );

          }
        )}

      </ScrollView>

    </View>

  );
}


const styles =
  StyleSheet.create({

    container: {
      marginTop: 28,
    },


    header: {
      paddingHorizontal: 0,

      flexDirection: "row",

      alignItems: "flex-end",

      justifyContent:
        "space-between",

      marginBottom: 16,
    },


    title: {
      color: "#FFFFFF",

      fontSize: 22,

      fontWeight: "700",
    },


    subtitle: {
      color: "#777",

      fontSize: 13,

      marginTop: 4,
    },


    seeAll: {
      color: ACCENT_COLOR,

      fontSize: 14,

      fontWeight: "600",
    },


    scrollContent: {
      paddingRight: 20,
    },


    card: {
      width: 235,

      backgroundColor: "#171717",

      borderRadius: 18,

      marginRight: 14,

      overflow: "hidden",

      borderWidth: 1,

      borderColor:
        "rgba(255,255,255,0.06)",
    },


    imageContainer: {
      height: 145,

      position: "relative",

      backgroundColor: "#111",
    },


    image: {
      width: "100%",

      height: "100%",
    },


    imagePlaceholder: {
      flex: 1,

      alignItems: "center",

      justifyContent: "center",

      backgroundColor: "#111",
    },


    distanceBadge: {
      position: "absolute",

      bottom: 10,

      left: 10,

      flexDirection: "row",

      alignItems: "center",

      gap: 4,

      backgroundColor:
        "rgba(13,13,13,0.88)",

      paddingHorizontal: 9,

      paddingVertical: 5,

      borderRadius: 10,
    },


    distanceText: {
      color: "#FFFFFF",

      fontSize: 12,

      fontWeight: "600",
    },


    info: {
      padding: 14,
    },


    name: {
      color: "#FFFFFF",

      fontSize: 17,

      fontWeight: "700",
    },


    category: {
      color: ACCENT_COLOR,

      fontSize: 13,

      marginTop: 5,

      fontWeight: "600",
    },


    bottomRow: {
      flexDirection: "row",

      alignItems: "center",

      marginTop: 10,

      gap: 10,
    },


    rating: {
      flexDirection: "row",

      alignItems: "center",

      gap: 4,
    },


    ratingText: {
      color: "#CCCCCC",

      fontSize: 12,

      fontWeight: "600",
    },


    location: {
      flex: 1,

      color: "#777",

      fontSize: 12,
    },

  });