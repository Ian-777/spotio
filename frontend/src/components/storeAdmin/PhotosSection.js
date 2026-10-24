import {
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";

import * as ImagePicker from "expo-image-picker";

import {
  uploadStoreCoverImage,
  uploadStoreGalleryImages,
  deleteStorePhoto,
  uploadStoreVideo,
  deleteStoreVideo,
} from "../../services/storesService";

import API_URL from "../../config/api";
import ReadOnlyNotice from "./ReadOnlyNotice";
import StoreVideoPlayer from "../common/StoreVideoPlayer";

const MAX_VIDEO_SECONDS = 60;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

const MAX_GALLERY_PHOTOS = 6;

export default function PhotosSection({
  storeId,
  userToken,
  images,
  videoUrl,
  onChanged,
  isOwner,
}) {

  const [loading, setLoading] = useState(false);

  const coverImage = (images || []).find(
    (image) => image.image_type === "cover"
  );

  const galleryImages = (images || []).filter(
    (image) => image.image_type === "gallery"
  );

  async function requestPermission() {

    const { status } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {

      Alert.alert(
        "Permiso requerido",
        "Necesitamos acceso a tus fotos para poder seleccionar imágenes del establecimiento."
      );

      return false;
    }

    return true;
  }

  async function handlePickCover() {

    try {

      const allowed = await requestPermission();

      if (!allowed) {
        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [16, 10],
          quality: 0.8,
        });

      if (
        result.canceled ||
        !result.assets ||
        result.assets.length === 0
      ) {
        return;
      }

      setLoading(true);

      await uploadStoreCoverImage(
        userToken,
        storeId,
        result.assets[0].uri
      );

      await onChanged();

    } catch (error) {

      console.log("ERROR COVER IMAGE:", error);

      Alert.alert(
        "Error",
        error.message ||
        "No fue posible actualizar la portada."
      );

    } finally {

      setLoading(false);

    }

  }

  async function handlePickGallery() {

    try {

      const allowed = await requestPermission();

      if (!allowed) {
        return;
      }

      const remaining =
        MAX_GALLERY_PHOTOS - galleryImages.length;

      if (remaining <= 0) {

        Alert.alert(
          "Galería completa",
          `Puedes agregar hasta ${MAX_GALLERY_PHOTOS} fotos.`
        );

        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsMultipleSelection: true,
          selectionLimit: remaining,
          quality: 0.8,
        });

      if (
        result.canceled ||
        !result.assets ||
        result.assets.length === 0
      ) {
        return;
      }

      setLoading(true);

      const uris = result.assets.map(
        (asset) => asset.uri
      );

      await uploadStoreGalleryImages(
        userToken,
        storeId,
        uris
      );

      await onChanged();

    } catch (error) {

      console.log("ERROR GALLERY:", error);

      Alert.alert(
        "Error",
        error.message ||
        "No fue posible agregar las fotos."
      );

    } finally {

      setLoading(false);

    }

  }

    async function handlePickVideo() {

    try {

      const allowed = await requestPermission();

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

      if (asset.fileSize && asset.fileSize > MAX_VIDEO_BYTES) {

        Alert.alert(
          "Video muy pesado",
          "El video puede pesar hasta 50 MB."
        );

        return;
      }

      const isMov =
        asset.mimeType === "video/quicktime" ||
        asset.uri.toLowerCase().endsWith(".mov");

      setLoading(true);

      await uploadStoreVideo(
        userToken,
        storeId,
        {
          uri: asset.uri,
          name: isMov ? "store-video.mov" : "store-video.mp4",
          type: isMov ? "video/quicktime" : "video/mp4",
        }
      );

      await onChanged();

    } catch (error) {

      console.log("ERROR UPLOAD VIDEO:", error);

      Alert.alert(
        "Error",
        error.message ||
          "No fue posible subir el video."
      );

    } finally {

      setLoading(false);

    }

  }

  function handleRemoveVideo() {

    Alert.alert(
      "Eliminar video",
      "¿Seguro que deseas eliminar el video del establecimiento?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: removeVideo,
        },
      ]
    );

  }

  async function removeVideo() {

    try {

      setLoading(true);

      await deleteStoreVideo(userToken, storeId);

      await onChanged();

    } catch (error) {

      console.log("ERROR DELETE VIDEO:", error);

      Alert.alert(
        "Error",
        error.message ||
          "No fue posible eliminar el video."
      );

    } finally {

      setLoading(false);

    }

  }

  function handleRemoveGalleryImage(image_id) {

    Alert.alert(
      "Eliminar foto",
      "¿Seguro que deseas eliminar esta foto de la galería?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => removeGalleryImage(image_id),
        },
      ]
    );

  }

  async function removeGalleryImage(image_id) {

    try {

      setLoading(true);

      await deleteStorePhoto(
        userToken,
        storeId,
        image_id
      );

      await onChanged();

    } catch (error) {

      console.log("ERROR DELETE PHOTO:", error);

      Alert.alert(
        "Error",
        error.message ||
        "No fue posible eliminar la foto."
      );

    } finally {

      setLoading(false);

    }

  }

  return (

    <View
      style={styles.wrapper}
      pointerEvents={isOwner ? "auto" : "none"}
    >

            {!isOwner && <ReadOnlyNotice />}

      {/* =========================
          VIDEO
      ========================= */}

      <Text style={styles.label}>
        Video
      </Text>

      <Text style={styles.helper}>
        Opcional. Si lo agregas, será lo primero que vean al abrir tu establecimiento. Hasta 60 segundos y 50 MB.
      </Text>

      {videoUrl ? (

        <View style={styles.videoBlock}>

          <StoreVideoPlayer
            key={videoUrl}
            uri={
              videoUrl.startsWith("http")
                ? videoUrl
                : `${API_URL}${videoUrl}`
            }
          />

          <View style={styles.videoActions}>

            <TouchableOpacity
              style={styles.videoButton}
              onPress={handlePickVideo}
              disabled={loading}
            >

              <Text style={styles.videoButtonText}>
                Reemplazar
              </Text>

            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.videoButton, styles.videoButtonDanger]}
              onPress={handleRemoveVideo}
              disabled={loading}
            >

              <Text style={styles.videoButtonDangerText}>
                Eliminar
              </Text>

            </TouchableOpacity>

          </View>

        </View>

      ) : (

        <TouchableOpacity
          style={styles.videoPlaceholder}
          onPress={handlePickVideo}
          disabled={loading}
        >

          <Text style={styles.coverIcon}>🎬</Text>

          <Text style={styles.coverPlaceholderTitle}>
            Agregar video
          </Text>

        </TouchableOpacity>

      )}

      {/* =========================
          PORTADA
      ========================= */}

      <Text style={styles.label}>
        Foto de portada
      </Text>

      <Text style={styles.helper}>
        Toca la imagen para reemplazarla.
      </Text>

      <TouchableOpacity
        style={styles.coverContainer}
        onPress={handlePickCover}
        disabled={loading}
      >

        {coverImage ? (

          <Image
            source={{
              uri: `${API_URL}${coverImage.image_url}`,
            }}
            style={styles.coverImage}
          />

        ) : (

          <View style={styles.coverPlaceholder}>

            <Text style={styles.coverIcon}>📷</Text>

            <Text style={styles.coverPlaceholderTitle}>
              Agregar foto de portada
            </Text>

          </View>

        )}

        <View style={styles.coverOverlay}>

          <Text style={styles.coverOverlayText}>
            Cambiar portada
          </Text>

        </View>

      </TouchableOpacity>

      {/* =========================
          GALERÍA
      ========================= */}

      <View style={styles.galleryHeader}>

        <View style={styles.galleryTitles}>

          <Text style={styles.label}>Galería</Text>

          <Text style={styles.helper}>
            Hasta {MAX_GALLERY_PHOTOS} fotos.
          </Text>

        </View>

        <Text style={styles.counter}>
          {galleryImages.length}/{MAX_GALLERY_PHOTOS}
        </Text>

      </View>

      <View style={styles.galleryContainer}>

        {galleryImages.map((image) => (

          <View
            key={image.image_id}
            style={styles.galleryItem}
          >

            <Image
              source={{
                uri: `${API_URL}${image.image_url}`,
              }}
              style={styles.galleryImage}
            />

            <TouchableOpacity
              style={styles.removeGalleryButton}
              onPress={() =>
                handleRemoveGalleryImage(image.image_id)
              }
              disabled={loading}
            >

              <Text style={styles.removeGalleryText}>×</Text>

            </TouchableOpacity>

          </View>

        ))}

        {galleryImages.length < MAX_GALLERY_PHOTOS && (

          <TouchableOpacity
            style={styles.addGalleryButton}
            onPress={handlePickGallery}
            disabled={loading}
          >

            <Text style={styles.addGalleryIcon}>+</Text>

            <Text style={styles.addGalleryText}>Agregar</Text>

          </TouchableOpacity>

        )}

      </View>

      {loading && (

        <View style={styles.loadingOverlay}>

          <ActivityIndicator
            size="large"
            color="#7C3AED"
          />

        </View>

      )}

    </View>

  );

}

const styles = StyleSheet.create({

  wrapper: {
    paddingBottom: 40,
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
    marginBottom: 14,
  },

    videoBlock: {
    marginBottom: 28,
  },

  videoActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },

  videoButton: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#7C3AED",
    backgroundColor: "rgba(124,58,237,0.12)",
    alignItems: "center",
  },

  videoButtonText: {
    color: "#7C3AED",
    fontSize: 13,
    fontWeight: "700",
  },

  videoButtonDanger: {
    borderColor: "rgba(239,68,68,0.6)",
    backgroundColor: "rgba(239,68,68,0.08)",
  },

  videoButtonDangerText: {
    color: "#EF4444",
    fontSize: 13,
    fontWeight: "700",
  },

  videoPlaceholder: {
    height: 150,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#333333",
    borderStyle: "dashed",
    backgroundColor: "#181818",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },

  coverContainer: {
    height: 210,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 28,
    backgroundColor: "#181818",
    borderWidth: 1,
    borderColor: "#333333",
  },

  coverImage: {
    width: "100%",
    height: "100%",
  },

  coverPlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderStyle: "dashed",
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

  coverOverlay: {
    position: "absolute",
    right: 12,
    bottom: 12,
    backgroundColor: "rgba(0,0,0,0.75)",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  coverOverlayText: {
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
    backgroundColor: "rgba(0,0,0,0.75)",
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

  loadingOverlay: {
    marginTop: 20,
    alignItems: "center",
  },

});