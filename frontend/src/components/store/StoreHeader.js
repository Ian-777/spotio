import React, {
  useContext,
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Share,
} from "react-native";

import {
  FontAwesome,
  Ionicons,
} from "@expo/vector-icons";

import GalleryCarousel from "./GalleryCarousel";

import {
  AuthContext,
} from "../../context/AuthContext";

import {
  checkFavorite,
  addFavorite,
  removeFavorite,
} from "../../services/favoritesService";

export default function StoreHeader({
  store,
  user,
}) {

  const { userToken } = useContext(AuthContext);

  const [isFavorite, setIsFavorite] = useState(false);
  const [checkingFavorite, setCheckingFavorite] = useState(true);
  const [togglingFavorite, setTogglingFavorite] = useState(false);

  const scaleAnim = useState(new Animated.Value(1))[0];

  useEffect(() => {

    checkFavoriteStatus();

  }, [store.store_id, userToken]);

  async function checkFavoriteStatus() {

    if (!userToken) {
      setCheckingFavorite(false);
      return;
    }

    try {

      const exists = await checkFavorite(
        userToken,
        store.store_id
      );

      setIsFavorite(exists);

    } catch (error) {

      console.log("ERROR CHECK FAVORITE:", error);

    } finally {

      setCheckingFavorite(false);

    }

  }

  async function handleToggleFavorite() {

    if (!userToken) {
      return;
    }

    try {

      setTogglingFavorite(true);

      if (isFavorite) {

        await removeFavorite(userToken, store.store_id);

        setIsFavorite(false);

      } else {

        await addFavorite(userToken, store.store_id);

        setIsFavorite(true);

        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.3,
            duration: 150,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 150,
            useNativeDriver: true,
          }),
        ]).start();

      }

    } catch (error) {

      console.log("ERROR TOGGLE FAVORITE:", error);

    } finally {

      setTogglingFavorite(false);

    }

  }


  async function handleShare() {
    try {
      const deepLink = `skodi://store/${store.store_id}`;
      const ratingText = store.average_rating
        ? ` · ★ ${store.average_rating}`
        : "";
      const locationText = [store.address, store.locality_name]
        .filter(Boolean)
        .join(", ");

      const message =
        `📍 *${store.name}*${ratingText}\n` +
        (locationText ? `📌 ${locationText}\n` : "") +
        `\nDescúbrelo en SKODI:\n${deepLink}`;

      await Share.share({
        message,
        title: store.name,
      });
    } catch (error) {
      console.log("ERROR SHARE STORE:", error);
    }
  }

  return (
    <View>
      <View style={styles.galleryWrapper}>

        <GalleryCarousel
          store={store}
          user={user}
        />

        {userToken && !checkingFavorite && (

          <TouchableOpacity
            style={styles.favoriteButton}
            activeOpacity={0.85}
            disabled={togglingFavorite}
            onPress={handleToggleFavorite}
          >

            <Animated.View
              style={{
                transform: [{ scale: scaleAnim }],
              }}
            >

              <FontAwesome
                name={isFavorite ? "heart" : "heart-o"}
                size={20}
                color={isFavorite ? "#7C3AED" : "#FFFFFF"}
              />

            </Animated.View>

          </TouchableOpacity>

        )}

        <TouchableOpacity
          style={styles.shareButton}
          activeOpacity={0.85}
          onPress={handleShare}
        >
          <Ionicons
            name="share-social-outline"
            size={20}
            color="#FFFFFF"
          />
        </TouchableOpacity>

      </View>

      <View style={styles.container}>
        {(() => {
          const categoryList =
            Array.isArray(store.categories) && store.categories.length > 0
              ? store.categories
              : store.category_name
              ? [{ name: store.category_name }]
              : [];

          if (categoryList.length === 0) return null;

          return (
            <View style={styles.badgeContainer}>
              {categoryList.map((cat, index) => {
                const catName =
                  typeof cat === "string" ? cat : cat.name;

                if (!catName) return null;

                return (
                  <Text
                    key={cat.category_id || `${catName}-${index}`}
                    style={[
                      styles.badge,
                      {
                        backgroundColor:
                          catName === "Comer"
                            ? "#3B82F6"
                            : "#7C3AED",
                      },
                    ]}
                  >
                    {catName}
                  </Text>
                );
              })}
            </View>
          );
        })()}

        <Text style={styles.title}>
          {store.name}
        </Text>

        {(() => {
          const subList =
            Array.isArray(store.subcategories) && store.subcategories.length > 0
              ? store.subcategories
                  .map((sub) => (typeof sub === "string" ? sub : sub.name))
                  .filter(Boolean)
              : store.subcategory_name
              ? [store.subcategory_name]
              : [];

          if (subList.length === 0) return null;

          const visibleSubs = subList.slice(0, 3);
          const extraCount = subList.length - visibleSubs.length;

          return (
            <View style={styles.subcategoriesRow}>
              <Text style={styles.subcategoriesText} numberOfLines={1}>
                {visibleSubs.join(" · ")}
                {extraCount > 0 ? ` · +${extraCount}` : ""}
              </Text>
            </View>
          );
        })()}

      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    galleryWrapper: {
      position: "relative",
    },

    favoriteButton: {
      position: "absolute",
      top: 18,
      left: 18,
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: "rgba(0,0,0,0.55)",
      alignItems: "center",
      justifyContent: "center",
    },

    shareButton: {
      position: "absolute",
      top: 50,
      right: 18,
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: "rgba(0,0,0,0.55)",
      alignItems: "center",
      justifyContent: "center",
    },

    container: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 6,
      backgroundColor:
        "#0D0D0D",
    },

    title: {
      color: "#FFFFFF",
      fontSize: 30,
      fontWeight: "bold",
      marginBottom: 8,
    },

    subcategoriesRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 6,
    },

    subcategoriesText: {
      color: "#C4B5FD",
      fontSize: 14,
      fontWeight: "600",
    },

    badgeContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 18,
    },

    badge: {
      alignSelf: "flex-start",
      color: "#FFFFFF",
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 12,
      fontSize: 13,
      fontWeight: "bold",
    },


  });