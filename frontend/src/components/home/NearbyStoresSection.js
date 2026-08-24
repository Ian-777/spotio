import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
} from "react-native";

import {
  Ionicons,
} from "@expo/vector-icons";

import {
  getDistance,
  formatDistance,
} from "../../utils/distance";


const ACCENT_COLOR = "#7C3AED";


export default function NearbyStores({
  stores = [],
  userLocation,
  onStorePress,
}) {

  if (!stores.length) {
    return null;
  }


  const nearbyStores = stores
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

      let distance = null;

      if (
        userLocation &&
        Number.isFinite(
          Number(userLocation.latitude)
        ) &&
        Number.isFinite(
          Number(userLocation.longitude)
        )
      ) {

        distance = getDistance(
          Number(userLocation.latitude),
          Number(userLocation.longitude),
          Number(store.latitude),
          Number(store.longitude)
        );

      }

      return {
        ...store,
        distance,
      };

    })
    .sort((a, b) => {

      if (a.distance === null) {
        return 1;
      }

      if (b.distance === null) {
        return -1;
      }

      return (
        a.distance -
        b.distance
      );

    })
    .slice(0, 5);


  if (!nearbyStores.length) {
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
            Lugares que podrían interesarte
          </Text>

        </View>

      </View>


      {/* =========================
          STORE CARDS
      ========================= */}

      {nearbyStores.map((store) => {

        const coverImage =
          store.images?.find(
            (image) =>
              image.is_primary === true
          )?.image_url ||
          store.images?.[0]?.image_url;


        return (

          <TouchableOpacity
            key={`nearby-${store.store_id}`}
            style={styles.card}
            activeOpacity={0.88}
            onPress={() =>
              onStorePress(store)
            }
          >

            {/* =====================
                IMAGEN
            ===================== */}

            <View style={styles.imageContainer}>

              {coverImage ? (

                <Image
                  source={{
                    uri: coverImage,
                  }}
                  style={styles.image}
                  resizeMode="cover"
                />

              ) : (

                <View
                  style={
                    styles.imagePlaceholder
                  }
                >

                  <Ionicons
                    name="storefront-outline"
                    size={32}
                    color="#666"
                  />

                </View>

              )}


              {/* DESTACADO */}

              {store.is_featured && (

                <View
                  style={styles.featuredBadge}
                >

                  <Ionicons
                    name="star"
                    size={11}
                    color="#FFFFFF"
                  />

                  <Text
                    style={
                      styles.featuredText
                    }
                  >
                    Destacado
                  </Text>

                </View>

              )}

            </View>


            {/* =====================
                INFO
            ===================== */}

            <View style={styles.info}>

              <Text
                style={styles.name}
                numberOfLines={1}
              >
                {store.name}
              </Text>


              {/* CATEGORÍA */}

              {store.category_name && (

                <Text
                  style={styles.category}
                  numberOfLines={1}
                >
                  {store.category_name}
                </Text>

              )}


              {/* RATING + DISTANCIA */}

              <View style={styles.metaRow}>

                {store.average_rating !==
                  null &&
                  store.average_rating !==
                    undefined && (

                  <View
                    style={styles.metaItem}
                  >

                    <Ionicons
                      name="star"
                      size={14}
                      color="#F5C542"
                    />

                    <Text
                      style={
                        styles.rating
                      }
                    >
                      {Number(
                        store.average_rating
                      ).toFixed(1)}
                    </Text>

                  </View>

                )}


                {store.distance !==
                  null && (

                  <View
                    style={styles.metaItem}
                  >

                    <Ionicons
                      name="location-outline"
                      size={14}
                      color="#999"
                    />

                    <Text
                      style={
                        styles.distance
                      }
                    >
                      {formatDistance(
                        store.distance
                      )}
                    </Text>

                  </View>

                )}

              </View>


              {/* ESTADO */}

              {store.status?.label && (

                <View
                  style={styles.statusRow}
                >

                  <View
                    style={[
                      styles.statusDot,
                      store.status.is_open
                        ? styles.openDot
                        : styles.closedDot,
                    ]}
                  />

                  <Text
                    style={[
                      styles.statusText,
                      store.status.is_open
                        ? styles.openText
                        : styles.closedText,
                    ]}
                  >
                    {store.status.label}
                  </Text>

                </View>

              )}

            </View>


            {/* =====================
                ARROW
            ===================== */}

            <View
              style={styles.arrowContainer}
            >

              <Ionicons
                name="chevron-forward"
                size={20}
                color="#666"
              />

            </View>

          </TouchableOpacity>

        );

      })}

    </View>

  );
}


const styles = StyleSheet.create({

  container: {
    paddingTop: 25,
  },


  header: {
    marginBottom: 16,
  },


  title: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "700",
  },


  subtitle: {
    color: "#777777",
    fontSize: 14,
    marginTop: 4,
  },


  card: {
    minHeight: 112,

    flexDirection: "row",

    backgroundColor: "#171717",

    borderRadius: 18,

    marginBottom: 12,

    overflow: "hidden",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.06)",
  },


  imageContainer: {
    width: 112,

    minHeight: 112,

    position: "relative",

    overflow: "hidden",
  },


  image: {
    width: "100%",
    height: "100%",
  },


  imagePlaceholder: {
    flex: 1,

    backgroundColor: "#222222",

    alignItems: "center",
    justifyContent: "center",
  },


  featuredBadge: {
    position: "absolute",

    left: 7,
    top: 7,

    flexDirection: "row",

    alignItems: "center",

    gap: 4,

    paddingHorizontal: 7,
    paddingVertical: 4,

    borderRadius: 8,

    backgroundColor:
      "rgba(124,58,237,0.92)",
  },


  featuredText: {
    color: "#FFFFFF",

    fontSize: 10,

    fontWeight: "700",
  },


  info: {
    flex: 1,

    paddingVertical: 14,
    paddingHorizontal: 14,

    justifyContent: "center",

    minWidth: 0,
  },


  name: {
    color: "#FFFFFF",

    fontSize: 17,

    fontWeight: "700",
  },


  category: {
    color: ACCENT_COLOR,

    fontSize: 13,

    fontWeight: "600",

    marginTop: 4,
  },


  metaRow: {
    flexDirection: "row",

    alignItems: "center",

    marginTop: 9,

    gap: 12,
  },


  metaItem: {
    flexDirection: "row",

    alignItems: "center",

    gap: 4,
  },


  rating: {
    color: "#BBBBBB",

    fontSize: 12,

    fontWeight: "600",
  },


  distance: {
    color: "#999999",

    fontSize: 12,
  },


  statusRow: {
    flexDirection: "row",

    alignItems: "center",

    marginTop: 7,
  },


  statusDot: {
    width: 7,
    height: 7,

    borderRadius: 4,

    marginRight: 6,
  },


  openDot: {
    backgroundColor: "#22C55E",
  },


  closedDot: {
    backgroundColor: "#777777",
  },


  statusText: {
    fontSize: 11,
  },


  openText: {
    color: "#22C55E",
  },


  closedText: {
    color: "#888888",
  },


  arrowContainer: {
    width: 34,

    alignItems: "center",
    justifyContent: "center",
  },

});