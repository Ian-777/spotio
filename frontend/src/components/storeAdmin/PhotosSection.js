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
} from "../../services/storesService";

import API_URL from "../../config/api";
import ReadOnlyNotice from "./ReadOnlyNotice";

const MAX_GALLERY_PHOTOS = 6;

export default function PhotosSection({
  storeId,
  userToken,
  images,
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