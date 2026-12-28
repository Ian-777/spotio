import {
  useContext,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";

import * as ImagePicker from "expo-image-picker";

import {
  RegisterStoreContext,
} from "../../context/RegisterStoreContext";

import PrimaryButton from "../common/PrimaryButton";
import StoreVideoPlayer from "../common/StoreVideoPlayer";

const MAX_GALLERY_PHOTOS = 6;
const MAX_VIDEO_SECONDS = 60;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export default function StepFivePhotos() {

  const {
    storeData,
    updateStoreData,
    setStep,
  } = useContext(
    RegisterStoreContext
  );

  const [loading, setLoading] =
    useState(false);

  async function requestPermission() {

    const { status } =
      await ImagePicker
        .requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {

      Alert.alert(
        "Permiso requerido",
        "Necesitamos acceso a tus fotos para poder seleccionar imágenes del establecimiento."
      );

      return false;
    }

    return true;
  }

  async function pickCoverImage() {

    try {

      const allowed =
        await requestPermission();

      if (!allowed) {
        return;
      }

      setLoading(true);

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [16, 10],
          quality: 0.8,
        });

      if (
        !result.canceled &&
        result.assets &&
        result.assets.length > 0
      ) {

        updateStoreData({
          coverImage:
            result.assets[0].uri,
        });

      }

    } catch (error) {

      console.log(
        "ERROR COVER IMAGE:",
        error
      );

      Alert.alert(
        "Error",
        "No fue posible seleccionar la imagen."
      );

    } finally {

      setLoading(false);

    }

  }

  async function pickGalleryImages() {

    try {

      const allowed =
        await requestPermission();

      if (!allowed) {
        return;
      }

      const currentGallery =
        storeData.gallery || [];

      const remaining =
        MAX_GALLERY_PHOTOS -
        currentGallery.length;

      if (remaining <= 0) {

        Alert.alert(
          "Galería completa",
          `Puedes agregar hasta ${MAX_GALLERY_PHOTOS} fotos adicionales.`
        );

        return;
      }

      setLoading(true);

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsMultipleSelection: true,
          selectionLimit: remaining,
          quality: 0.8,
        });

      if (
        !result.canceled &&
        result.assets
      ) {

        const selected =
          result.assets.map(
            (asset) => asset.uri
          );

        updateStoreData({
          gallery: [
            ...currentGallery,
            ...selected,
          ],
        });

      }

    } catch (error) {

      console.log(
        "ERROR GALLERY:",
        error
      );

      Alert.alert(
        "Error",
        "No fue posible seleccionar las imágenes."
      );

    } finally {

      setLoading(false);

    }

  }

  async function pickVideo() {

    try {

      const allowed =
        await requestPermission();

      if (!allowed) {
        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["videos"],
          allowsMultipleSelection: false,
          videoMaxDuration: MAX_VIDEO_SECONDS,
        });

      if (
        result.canceled ||
        !result.assets ||
        result.assets.length === 0
      ) {
        return;
      }

      const asset = result.assets[0];

      // El selector no siempre limita la duración,
      // así que se comprueba aquí.
      if (
        asset.duration &&
        asset.duration > MAX_VIDEO_SECONDS * 1000
      ) {

        Alert.alert(
          "Video muy largo",
          `El video puede durar hasta ${MAX_VIDEO_SECONDS} segundos.`
        );

        return;
      }

      if (
        asset.fileSize &&
        asset.fileSize > MAX_VIDEO_BYTES
      ) {

        Alert.alert(
          "Video muy pesado",
          "El video puede pesar hasta 50 MB."
        );

        return;
      }

      const isMov =
        asset.mimeType === "video/quicktime" ||
        asset.uri.toLowerCase().endsWith(".mov");

      updateStoreData({
        video: {
          uri: asset.uri,
          name: isMov
            ? "store-video.mov"
            : "store-video.mp4",
          type: isMov
            ? "video/quicktime"
            : "video/mp4",
        },
      });

    } catch (error) {

      console.log(
        "ERROR VIDEO:",
        error
      );

      Alert.alert(
        "Error",
        "No fue posible seleccionar el video."
      );

    }

  }

  function removeVideo() {

    updateStoreData({
      video: null,
    });

  }

  function removeCoverImage() {

    updateStoreData({
      coverImage: null,
    });

  }

  function removeGalleryImage(
    index
  ) {

    const updated =
      (storeData.gallery || [])
        .filter(
          (_, imageIndex) =>
            imageIndex !== index
        );

    updateStoreData({
      gallery: updated,
    });

  }

  function handleContinue() {

    if (!storeData.coverImage) {

      Alert.alert(
        "Foto de portada",
        "Selecciona una foto de portada para continuar."
      );

      return;
    }

    setStep(6);

  }

  return (

    <ScrollView
      style={styles.container}
      contentContainerStyle={
        styles.contentContainer
      }
      showsVerticalScrollIndicator={false}
    >

      <Text
        style={styles.sectionTitle}
      >
        Muéstrale tu establecimiento al mundo
      </Text>

      <Text
        style={styles.sectionSubtitle}
      >
        Agrega una foto de portada y algunas fotos adicionales para que las personas conozcan mejor tu establecimiento.
      </Text>

      {/* =========================
          PORTADA
      ========================= */}

      <Text
        style={styles.label}
      >
        Foto de portada
      </Text>

      <Text
        style={styles.helper}
      >
        Esta será la imagen principal de tu establecimiento.
      </Text>

      {storeData.coverImage ? (

        <View
          style={styles.coverPreviewContainer}
        >

          <Image
            source={{
              uri: storeData.coverImage,
            }}
            style={styles.coverImage}
          />

          <TouchableOpacity
            style={styles.removeCoverButton}
            onPress={
              removeCoverImage
            }
          >

            <Text
              style={styles.removeButtonText}
            >
              ✕ Eliminar
            </Text>

          </TouchableOpacity>

        </View>

      ) : (

        <TouchableOpacity
          style={styles.coverPlaceholder}
          onPress={
            pickCoverImage
          }
          disabled={loading}
        >

          <Text
            style={styles.coverIcon}
          >
            📷
          </Text>

          <Text
            style={styles.coverPlaceholderTitle}
          >
            Agregar foto de portada
          </Text>

          <Text
            style={styles.coverPlaceholderText}
          >
            Toca para seleccionar una imagen
          </Text>

        </TouchableOpacity>

      )}

      {/* =========================
          VIDEO
      ========================= */}

      <Text
        style={styles.label}
      >
        Video (opcional)
      </Text>

      <Text
        style={styles.helper}
      >
        Si lo agregas, será lo primero que vean al abrir tu establecimiento. Hasta 60 segundos y 50 MB.
      </Text>

      {storeData.video ? (

        <View
          style={styles.coverPreviewContainer}
        >

          <StoreVideoPlayer
            key={storeData.video.uri}
            uri={storeData.video.uri}
          />

          <TouchableOpacity
            style={styles.removeVideoButton}
            onPress={
              removeVideo
            }
          >

            <Text
              style={styles.removeButtonText}
            >
              ✕ Quitar
            </Text>

          </TouchableOpacity>

        </View>

      ) : (

        <TouchableOpacity
          style={styles.videoPlaceholder}
          onPress={
            pickVideo
          }
          disabled={loading}
        >

          <Text
            style={styles.coverIcon}
          >
            🎬
          </Text>

          <Text
            style={styles.coverPlaceholderTitle}
          >
            Agregar video
          </Text>

        </TouchableOpacity>

      )}

      {/* =========================
          GALERÍA
      ========================= */}

      <View
        style={styles.galleryHeader}
      >

        <View
          style={styles.galleryTitles}
        >

          <Text
            style={styles.label}
          >
            Galería
          </Text>

          <Text
            style={styles.helper}
          >
            Hasta {MAX_GALLERY_PHOTOS} fotos adicionales.
          </Text>

        </View>

        <Text
          style={styles.counter}
        >
          {(storeData.gallery || []).length}/
          {MAX_GALLERY_PHOTOS}
        </Text>

      </View>

      <View
        style={styles.galleryContainer}
      >

        {(storeData.gallery || [])
          .map((uri, index) => (

            <View
              key={`${uri}-${index}`}
              style={styles.galleryItem}
            >

              <Image
                source={{
                  uri,
                }}
                style={styles.galleryImage}
              />

              <TouchableOpacity
                style={
                  styles.removeGalleryButton
                }
                onPress={() =>
                  removeGalleryImage(
                    index
                  )
                }
              >

                <Text
                  style={
                    styles.removeGalleryText
                  }
                >
                  ×
                </Text>

              </TouchableOpacity>

            </View>

          ))}

        {(storeData.gallery || [])
          .length <
          MAX_GALLERY_PHOTOS && (

            <TouchableOpacity
              style={styles.addGalleryButton}
              onPress={
                pickGalleryImages
              }
              disabled={loading}
            >

              <Text
                style={styles.addGalleryIcon}
              >
                +
              </Text>

              <Text
                style={styles.addGalleryText}
              >
                Agregar
              </Text>

            </TouchableOpacity>

          )}

      </View>

      {/* =========================
          CONTINUAR
      ========================= */}

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setStep(4)}
          disabled={loading}
        >
          <Text style={styles.backButtonText}>Atrás</Text>
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <PrimaryButton
            title="Continuar"
            onPress={handleContinue}
            disabled={loading}
          />
        </View>
      </View>

    </ScrollView>

  );

}

const styles =
  StyleSheet.create({

    container: {
      flex: 1,
      backgroundColor: "#0D0D0D",
    },

    contentContainer: {
      padding: 20,
      paddingBottom: 70,
    },

    sectionTitle: {
      color: "#FFFFFF",
      fontSize: 24,
      fontWeight: "700",
      marginBottom: 8,
    },

    sectionSubtitle: {
      color: "#A1A1AA",
      fontSize: 14,
      lineHeight: 20,
      marginBottom: 28,
    },

    label: {
      color: "#FFFFFF",
      fontSize: 17,
      fontWeight: "700",
    },

    helper: {
      color: "#71717A",
      fontSize: 13,
      marginTop: 5,
      lineHeight: 18,
    },

    coverPlaceholder: {
      height: 210,
      backgroundColor: "#181818",
      borderRadius: 16,
      borderWidth: 1,
      borderColor: "#333333",
      borderStyle: "dashed",
      justifyContent: "center",
      alignItems: "center",
      marginTop: 14,
      marginBottom: 28,
    },

    coverIcon: {
      fontSize: 38,
      marginBottom: 10,
    },

    coverPlaceholderTitle: {
      color: "#FFFFFF",
      fontSize: 16,
      fontWeight: "700",
    },

    coverPlaceholderText: {
      color: "#71717A",
      fontSize: 13,
      marginTop: 5,
    },

    videoPlaceholder: {
      height: 150,
      backgroundColor: "#181818",
      borderRadius: 16,
      borderWidth: 1,
      borderColor: "#333333",
      borderStyle: "dashed",
      justifyContent: "center",
      alignItems: "center",
      marginTop: 14,
      marginBottom: 28,
    },

    removeVideoButton: {
      position: "absolute",
      right: 12,
      top: 12,
      backgroundColor:
        "rgba(0,0,0,0.75)",
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },

    coverPreviewContainer: {
      marginTop: 14,
      marginBottom: 28,
      position: "relative",
    },

    coverImage: {
      width: "100%",
      height: 210,
      borderRadius: 16,
    },

    removeCoverButton: {
      position: "absolute",
      right: 12,
      bottom: 12,
      backgroundColor:
        "rgba(0,0,0,0.75)",
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },

    removeButtonText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "600",
    },

    galleryHeader: {
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
      marginBottom: 14,
    },

    galleryTitles: {
      flex: 1,
    },

    counter: {
      color: "#8B5CF6",
      fontSize: 13,
      fontWeight: "700",
    },

    galleryContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
    },

    galleryItem: {
      width: "31.8%",
      aspectRatio: 1,
      borderRadius: 12,
      overflow: "hidden",
      position: "relative",
      backgroundColor: "#181818",
    },

    galleryImage: {
      width: "100%",
      height: "100%",
    },

    removeGalleryButton: {
      position: "absolute",
      top: 5,
      right: 5,
      width: 25,
      height: 25,
      borderRadius: 13,
      backgroundColor:
        "rgba(0,0,0,0.75)",
      justifyContent: "center",
      alignItems: "center",
    },

    removeGalleryText: {
      color: "#FFFFFF",
      fontSize: 20,
      lineHeight: 21,
    },

    addGalleryButton: {
      width: "31.8%",
      aspectRatio: 1,
      borderRadius: 12,
      backgroundColor: "#181818",
      borderWidth: 1,
      borderColor: "#333333",
      justifyContent: "center",
      alignItems: "center",
    },

    addGalleryIcon: {
      color: "#8B5CF6",
      fontSize: 32,
      fontWeight: "300",
    },

    addGalleryText: {
      color: "#A1A1AA",
      fontSize: 12,
      marginTop: 4,
    },

    actionsRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginTop: 30,
      marginHorizontal: 4,
      marginBottom: 10,
    },
    backButton: {
      height: 52,
      paddingHorizontal: 20,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: "#3F3F46",
      backgroundColor: "#181818",
      justifyContent: "center",
      alignItems: "center",
    },
    backButtonText: {
      color: "#FFFFFF",
      fontSize: 15,
      fontWeight: "600",
    },

  });