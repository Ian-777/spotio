import React, {
  useRef,
  useState,
} from "react";

import API_URL from "../../config/api";

import {
  View,
  Image,
  StyleSheet,
  FlatList,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
  Text,
  Modal,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import usePhotos from "../../hooks/usePhotos";

import StoreVideoPlayer from "../common/StoreVideoPlayer";

const { width, height } = Dimensions.get("window");

export default function GalleryCarousel({
  store,
  user,
}) {
  const {
    photos,
    loading,
  } = usePhotos(store, user);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [fullscreenVisible, setFullscreenVisible] = useState(false);
  const [fullscreenIndex, setFullscreenIndex] = useState(0);

  const fullscreenListRef = useRef(null);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#7C3AED" />
      </View>
    );
  }

  const videoUrl = store?.video_url
    ? store.video_url.startsWith("http")
      ? store.video_url
      : `${API_URL}${store.video_url}`
    : null;

  // Con video, es la primera diapositiva.
  const slides = videoUrl
    ? [{ isVideo: true }, ...photos]
    : photos;

  // Imagen de fondo del video: la portada, o la primera foto.
  const posterPhoto =
    photos.find((photo) => photo.image_type === "cover") ||
    photos[0];

  const posterUrl = posterPhoto?.image_url
    ? posterPhoto.image_url.startsWith("http")
      ? posterPhoto.image_url
      : `${API_URL}${posterPhoto.image_url}`
    : null;

  function openFullscreen(index) {
    setFullscreenIndex(index);
    setFullscreenVisible(true);
  }

  return (
    <View>
      {/* =========================
          CARRUSEL NORMAL
      ========================= */}
      <FlatList
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        data={slides}
        keyExtractor={(item, index) =>
          item.isVideo
            ? "store-video"
            : item.photo_id
              ? item.photo_id.toString()
              : index.toString()
        }
        onMomentumScrollEnd={(event) => {
          const index = Math.round(
            event.nativeEvent.contentOffset.x / width
          );
          setCurrentIndex(index);
        }}
        renderItem={({ item, index }) => {
          if (item.isVideo) {
            return (
              <TouchableOpacity
                activeOpacity={0.95}
                onPress={() => openFullscreen(index)}
              >
                {posterUrl ? (
                  <Image
                    source={{ uri: posterUrl }}
                    style={styles.image}
                  />
                ) : (
                  <View style={[styles.image, styles.posterEmpty]} />
                )}

                <View style={styles.posterOverlay} />

                <View style={styles.playButton}>
                  <Ionicons name="play" size={34} color="#FFFFFF" />
                </View>

                <View style={styles.badge}>
                  <Text style={styles.badgeText}>🎬 Video</Text>
                </View>
              </TouchableOpacity>
            );
          }

          if (!item?.image_url) {
            return null;
          }

          const imageUrl = item.image_url.startsWith("http")
            ? item.image_url
            : `${API_URL}${item.image_url}`;

          return (
            <TouchableOpacity
              activeOpacity={0.95}
              onPress={() => openFullscreen(index)}
            >
              <Image
                source={{ uri: imageUrl }}
                style={styles.image}
              />

              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {item.image_type === "cover"
                    ? "📍 Foto oficial"
                    : `👤 ${item.name || "Usuario"}`}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <View style={styles.counter}>
        <Text style={styles.counterText}>
          {currentIndex + 1}/{slides.length}
        </Text>
      </View>

      <View style={styles.dots}>
        {slides.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              currentIndex === index && styles.activeDot,
            ]}
          />
        ))}
      </View>

      {/* =========================
          VISOR PANTALLA COMPLETA (VIDEO + FOTOS)
      ========================= */}
      <Modal
        visible={fullscreenVisible}
        animationType="fade"
        transparent={false}
        supportedOrientations={["portrait", "landscape"]}
        onRequestClose={() => setFullscreenVisible(false)}
      >
        <View style={styles.fullscreenModal}>
          <TouchableOpacity
            style={styles.closeButton}
            activeOpacity={0.8}
            onPress={() => setFullscreenVisible(false)}
          >
            <Ionicons name="close" size={26} color="#FFFFFF" />
          </TouchableOpacity>

          <FlatList
            ref={fullscreenListRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            data={slides}
            initialScrollIndex={fullscreenIndex}
            getItemLayout={(_, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
            keyExtractor={(item, index) =>
              item.isVideo
                ? "full-video"
                : item.photo_id
                  ? `full-${item.photo_id}`
                  : `full-${index}`
            }
            onMomentumScrollEnd={(event) => {
              const index = Math.round(
                event.nativeEvent.contentOffset.x / width
              );
              setFullscreenIndex(index);
            }}
            renderItem={({ item, index }) => {
              if (item.isVideo) {
                const isActive = fullscreenVisible && fullscreenIndex === index;

                return (
                  <View style={styles.fullscreenSlide}>
                    {isActive && videoUrl ? (
                      <StoreVideoPlayer
                        uri={videoUrl}
                        autoPlay
                        style={styles.videoFull}
                      />
                    ) : posterUrl ? (
                      <Image
                        source={{ uri: posterUrl }}
                        style={styles.fullscreenImage}
                        resizeMode="contain"
                      />
                    ) : null}
                  </View>
                );
              }

              if (!item?.image_url) {
                return <View style={styles.fullscreenSlide} />;
              }

              const imageUrl = item.image_url.startsWith("http")
                ? item.image_url
                : `${API_URL}${item.image_url}`;

              return (
                <View style={styles.fullscreenSlide}>
                  <Image
                    source={{ uri: imageUrl }}
                    style={styles.fullscreenImage}
                    resizeMode="contain"
                  />
                </View>
              );
            }}
          />

          <View style={styles.fullscreenCounter}>
            <Text style={styles.counterText}>
              {fullscreenIndex + 1}/{slides.length}
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    width,
    height: 260,
  },
  posterEmpty: {
    backgroundColor: "#111",
  },
  posterOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  playButton: {
    position: "absolute",
    top: 98,
    alignSelf: "center",
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(124,58,237,0.9)",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 4,
  },
  fullscreenModal: {
    flex: 1,
    backgroundColor: "#000",
  },
  fullscreenSlide: {
    width,
    height,
    justifyContent: "center",
    alignItems: "center",
  },
  fullscreenImage: {
    width,
    height: height * 0.85,
  },
  videoFull: {
    width: "100%",
    flex: 1,
    borderRadius: 0,
  },
  closeButton: {
    position: "absolute",
    top: 56,
    right: 20,
    zIndex: 10,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  fullscreenCounter: {
    position: "absolute",
    bottom: 40,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  loading: {
    height: 260,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#111",
  },
  badge: {
    position: "absolute",
    left: 15,
    bottom: 15,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 12,
  },
  counter: {
    position: "absolute",
    top: 18,
    right: 18,
    backgroundColor: "rgba(0,0,0,.6)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  counterText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 13,
  },
  dots: {
    position: "absolute",
    bottom: 15,
    alignSelf: "center",
    flexDirection: "row",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
    backgroundColor: "#777",
  },
  activeDot: {
    backgroundColor: "#FFF",
    width: 18,
  },
});