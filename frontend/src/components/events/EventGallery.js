import {
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";

import * as ImagePicker from "expo-image-picker";

import {
  uploadEventImages,
  deleteEventImage,
} from "../../services/eventsService";

import API_URL from "../../config/api";

const MAX_GALLERY_PHOTOS = 6;

export default function EventGallery({
  eventId,
  userToken,
  images = [],
  onChanged,
}) {

  const [loading, setLoading] = useState(false);

  async function requestPermission() {

    const { status } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {

      Alert.alert(
        "Permiso requerido",
        "Necesitamos acceso a tus fotos para poder seleccionar imágenes."
      );

      return false;
    }

    return true;
  }

  async function handleAddPhotos() {

    try {

      const allowed = await requestPermission();

      if (!allowed) {
        return;
      }

      const remaining = MAX_GALLERY_PHOTOS - images.length;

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

      const uris = result.assets.map((asset) => asset.uri);

      await uploadEventImages(userToken, eventId, uris);

      await onChanged();

    } catch (error) {

      console.log("ERROR ADD EVENT PHOTOS:", error);

      Alert.alert(
        "Error",
        error.message || "No fue posible agregar las fotos."
      );

    } finally {

      setLoading(false);

    }

  }

  function handleRemovePhoto(imageId) {

    Alert.alert(
      "Eliminar foto",
      "¿Seguro que deseas eliminar esta foto?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => removePhoto(imageId),
        },
      ]
    );

  }

  async function removePhoto(imageId) {

    try {

      setLoading(true);

      await deleteEventImage(userToken, eventId, imageId);

      await onChanged();

    } catch (error) {

      console.log("ERROR DELETE EVENT PHOTO:", error);

      Alert.alert(
        "Error",
        error.message || "No fue posible eliminar la foto."
      );

    } finally {

      setLoading(false);

    }

  }

  if (!userToken && images.length === 0) {
    return null;
  }

  return (

    <View style={styles.container}>

      <View style={styles.header}>

        <Text style={styles.title}>Fotos</Text>

        {userToken && images.length < MAX_GALLERY_PHOTOS && (

          <TouchableOpacity
            onPress={handleAddPhotos}
            disabled={loading}
          >

            <Text style={styles.addText}>+ Agregar</Text>

          </TouchableOpacity>

        )}

      </View>

      {images.length === 0 ? (

        <Text style={styles.empty}>
          Aún no hay fotos de este evento.
        </Text>

      ) : (

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
        >

          {images.map((image) => (

            <View
              key={image.event_image_id}
              style={styles.imageWrapper}
            >

              <Image
                source={{
                  uri: `${API_URL}${image.image_url}`,
                }}
                style={styles.image}
              />

              {userToken && (

                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() =>
                    handleRemovePhoto(image.event_image_id)
                  }
                  disabled={loading}
                >

                  <Text style={styles.removeButtonText}>×</Text>

                </TouchableOpacity>

              )}

            </View>

          ))}

        </ScrollView>

      )}

      {loading && (

        <ActivityIndicator
          size="small"
          color="#7C3AED"
          style={styles.loader}
        />

      )}

    </View>

  );

}

const styles = StyleSheet.create({

  container: {
    marginBottom: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },

  addText: {
    color: "#7C3AED",
    fontSize: 14,
    fontWeight: "600",
  },

  empty: {
    color: "#777",
    fontSize: 13,
  },

  imageWrapper: {
    width: 110,
    height: 110,
    borderRadius: 12,
    overflow: "hidden",
    marginRight: 10,
    position: "relative",
    backgroundColor: "#181818",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  removeButton: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(0,0,0,0.75)",
    alignItems: "center",
    justifyContent: "center",
  },

  removeButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    lineHeight: 17,
  },

  loader: {
    marginTop: 10,
  },

});