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
} from "react-native";

import {
  FontAwesome,
} from "@expo/vector-icons";

import GalleryCarousel from "./GalleryCarousel";

import {
  AuthContext,
} from "../../context/AuthContext";

import {
  getFavorites,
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

      const favorites = await getFavorites(userToken);

      const exists = favorites.some(
        (favorite) => favorite.store_id === store.store_id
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

      </View>

      <View style={styles.container}>
        <View style={styles.badgeContainer}>
          <Text
            style={[
              styles.badge,
              {
                backgroundColor:
                  store.category_name ===
                    "Comer"
                    ? "#3B82F6"
                    : "#7C3AED",
              },
            ]}
          >
            {store.category_name}
          </Text>
        </View>

        <Text style={styles.title}>
          {store.name}
        </Text>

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

    container: {
      padding: 20,
      backgroundColor:
        "#0D0D0D",
    },

    title: {
      color: "#FFFFFF",
      fontSize: 30,
      fontWeight: "bold",
      marginBottom: 18,
    },

    badgeContainer: {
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