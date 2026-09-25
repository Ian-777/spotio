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


const ACCENT_COLOR = "#7C3AED";


export default function FeaturedStoresSection({
  stores = [],
  onStorePress,
  navigation,
}) {

  const allFeaturedStores =
    stores
      .filter(
        (store) =>
          store.is_featured === true &&
          (
            Number.isFinite(
              Number(store.latitude)
            ) &&
            Number.isFinite(
              Number(store.longitude)
            )
          )
      );

  const featuredStores =
    allFeaturedStores.slice(0, 5);


  if (!featuredStores.length) {
    return null;
  }


  return (

    <View style={styles.container}>

      {/* =========================
          HEADER
      ========================= */}

      <View style={styles.header}>

        <View>

          <View style={styles.titleRow}>

            <Ionicons
              name="star"
              size={19}
              color="#F5C542"
            />

            <Text style={styles.title}>
              Destacados
            </Text>

          </View>

          <Text style={styles.subtitle}>
            Lugares que vale la pena descubrir
          </Text>

        </View>


                <TouchableOpacity
          activeOpacity={0.7}
          onPress={() =>
            navigation?.navigate("StoreList", {
              title: "Destacados",
              stores: allFeaturedStores,
            })
          }
        >

          <Text style={styles.seeAll}>
            Ver todos
          </Text>

        </TouchableOpacity>

      </View>


      {/* =========================
          CARDS
      ========================= */}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={
          styles.scrollContent
        }
      >

        {featuredStores.map(
          (store) => {

            /*
              Buscar primero la imagen
              principal / portada.
            */

            const coverImage =
              store.images?.find(
                (image) =>
                  image.is_primary === true ||
                  image.image_type === "cover"
              );


            const image =
              coverImage?.image_url ||
              store.images?.[0]?.image_url ||
              store.image_url ||
              null;


            /*
              Las imágenes nuevas pueden
              venir como rutas relativas.
            */

            const imageUrl =
              image &&
                image.startsWith("http")
                ? image
                : image
                  ? `${API_URL}${image}`
                  : null;


            return (

              <TouchableOpacity
                key={
                  `featured-store-${store.store_id}`
                }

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
                  style={
                    styles.imageContainer
                  }
                >

                  {imageUrl ? (

                    <Image
                      source={{
                        uri: imageUrl,
                      }}
                      style={styles.image}
                    />

                  ) : (

                    <View
                      style={
                        styles.imagePlaceholder
                      }
                    >

                      <Ionicons
                        name="storefront-outline"
                        size={44}
                        color="#555"
                      />

                    </View>

                  )}


                  {/* OVERLAY */}

                  <View
                    style={
                      styles.imageOverlay
                    }
                  />


                  {/* DESTACADO */}

                  <View
                    style={
                      styles.featuredBadge
                    }
                  >

                    <Ionicons
                      name="star"
                      size={12}
                      color="#F5C542"
                    />

                    <Text
                      style={
                        styles.featuredText
                      }
                    >
                      Destacado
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
      marginTop: 34,
    },


    header: {
      flexDirection: "row",

      alignItems: "flex-end",

      justifyContent:
        "space-between",

      marginBottom: 16,
    },


    titleRow: {
      flexDirection: "row",

      alignItems: "center",

      gap: 8,
    },


    title: {
      color: "#FFFFFF",

      fontSize: 22,

      fontWeight: "700",
    },


    subtitle: {
      color: "#777",

      fontSize: 13,

      marginTop: 5,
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
      width: 270,

      backgroundColor: "#171717",

      borderRadius: 18,

      marginRight: 14,

      overflow: "hidden",

      borderWidth: 1,

      borderColor:
        "rgba(255,255,255,0.06)",
    },


    imageContainer: {
      height: 165,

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


    imageOverlay: {
      position: "absolute",

      left: 0,

      right: 0,

      bottom: 0,

      height: 75,

      backgroundColor:
        "rgba(0,0,0,0.22)",
    },


    featuredBadge: {
      position: "absolute",

      top: 12,

      left: 12,

      flexDirection: "row",

      alignItems: "center",

      gap: 5,

      backgroundColor:
        "rgba(13,13,13,0.88)",

      paddingHorizontal: 9,

      paddingVertical: 5,

      borderRadius: 10,
    },


    featuredText: {
      color: "#FFFFFF",

      fontSize: 11,

      fontWeight: "700",
    },


    info: {
      padding: 14,
    },


    name: {
      color: "#FFFFFF",

      fontSize: 18,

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