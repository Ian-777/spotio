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


export default function TopRatedStoresSection({
  stores = [],
  onStorePress,
  navigation,
}) {

  /*
    -------------------------------------------------------
    MEJOR VALORADOS
    -------------------------------------------------------

    Necesitamos:

    1. Tener una valoración.
    2. Tener al menos 3 reseñas.
    3. Ordenar primero por valoración.
    4. En caso de empate, priorizar más reseñas.
  */

    const allRatedStores =
    stores
      .filter((store) => {

        const rating =
          Number(store.average_rating);

        const totalRatings =
          Number(store.total_ratings);

        return (
          Number.isFinite(rating) &&
          rating > 0 &&
          Number.isFinite(totalRatings) &&
          totalRatings >= 3
        );

      })
      .sort((a, b) => {

        const ratingA =
          Number(a.average_rating);

        const ratingB =
          Number(b.average_rating);

        if (ratingB !== ratingA) {
          return ratingB - ratingA;
        }

        return (
          Number(b.total_ratings) -
          Number(a.total_ratings)
        );

      });

  const ratedStores =
    allRatedStores.slice(0, 10);


  if (!ratedStores.length) {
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
              name="trophy"
              size={19}
              color="#F5C542"
            />

            <Text style={styles.title}>
              Mejor valorados
            </Text>

          </View>

          <Text style={styles.subtitle}>
            Los favoritos de la comunidad
          </Text>

        </View>


                <TouchableOpacity
          activeOpacity={0.7}
          onPress={() =>
            navigation?.navigate("StoreList", {
              title: "Mejor valorados",
              stores: allRatedStores,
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

        {ratedStores.map(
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
              Convertir rutas relativas
              en URLs completas.
            */

            const imageUrl =
              image &&
              image.startsWith("http")
                ? image
                : image
                  ? `${API_URL}${image}`
                  : null;


            const rating =
              Number(
                store.average_rating
              ).toFixed(1);


            const totalRatings =
              Number(
                store.total_ratings
              );


            return (

              <TouchableOpacity
                key={
                  `top-rated-${store.store_id}`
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


                  {/* RATING */}

                  <View
                    style={
                      styles.ratingBadge
                    }
                  >

                    <Ionicons
                      name="star"
                      size={13}
                      color="#F5C542"
                    />

                    <Text
                      style={
                        styles.ratingBadgeText
                      }
                    >
                      {rating}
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

                    <Text
                      style={styles.reviews}
                    >
                      {totalRatings}{" "}
                      {totalRatings === 1
                        ? "reseña"
                        : "reseñas"}
                    </Text>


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


    ratingBadge: {
      position: "absolute",

      top: 12,

      left: 12,

      flexDirection: "row",

      alignItems: "center",

      gap: 5,

      backgroundColor:
        "rgba(13,13,13,0.9)",

      paddingHorizontal: 9,

      paddingVertical: 5,

      borderRadius: 10,
    },


    ratingBadgeText: {
      color: "#FFFFFF",

      fontSize: 12,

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


    reviews: {
      color: "#AAAAAA",

      fontSize: 12,

      fontWeight: "600",
    },


    location: {
      flex: 1,

      color: "#777",

      fontSize: 12,
    },

  });