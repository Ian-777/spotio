import React, {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Animated,
  ScrollView,
  Alert,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

import API_URL from "../../config/api";
import useReviews from "../../hooks/useReviews";
import { deletePhoto } from "../../services/photosService";
import LikeButton from "../review/LikeButton";
import PhotoViewer from "../common/ImageViewer";

function getInitials(name) {
  const parts = String(name || "U")
    .trim()
    .split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function formatRelativeDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "Hoy";
  if (diffDays === 1) return "Ayer";
  if (diffDays < 7) return `Hace ${diffDays} días`;

  return date.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

export default function ReviewSection({
  store,
  user,
}) {
  const [photos, setPhotos] = useState([]);
  const [editingOwnReview, setEditingOwnReview] = useState(false);

  const [viewerVisible, setViewerVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [viewerImages, setViewerImages] = useState([]);

  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.12,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.delay(1800),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const removePreviewPhoto = (indexToRemove) => {
    setPhotos((prev) =>
      prev.filter((_, index) => index !== indexToRemove)
    );
  };

  const {
    reviews,
    reviewText,
    setReviewText,
    hasReview,
    submitReview,
    deleteReview,
    reloadReviews,
    toggleLike,
  } = useReviews(store, user);

  const pickImages = async () => {
    const { status } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      return Alert.alert(
        "Permiso requerido",
        "Debes permitir acceso a la galería."
      );
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      allowsMultipleSelection: true,
      selectionLimit: 10,
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotos((prev) => [...prev, ...result.assets]);
    }
  };

  const removePhoto = async (photo_id) => {
    try {
      await deletePhoto(photo_id, user.user_id);
      await reloadReviews();
    } catch (error) {
      console.log(error);
    }
  };

  const openPhotoViewer = (reviewPhotos, index) => {
    const formattedPhotos = reviewPhotos.map((photo) => ({
      uri: photo.image_url.startsWith("http")
        ? photo.image_url
        : `${API_URL}${photo.image_url}`,
    }));

    setViewerImages(formattedPhotos);
    setSelectedImage(index);
    setViewerVisible(true);
  };

  const showComposer = !hasReview || editingOwnReview;

  return (
    <View style={styles.container}>
      {/* ENCABEZADO DE SECCIÓN */}
      <View style={styles.sectionHeader}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Reseñas</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>
              {reviews.length}
            </Text>
          </View>
        </View>

        {store?.average_rating ? (
          <View style={styles.ratingPill}>
            <Ionicons name="star" size={14} color="#FBBF24" />
            <Text style={styles.ratingPillText}>
              {store.average_rating}
            </Text>
          </View>
        ) : null}
      </View>

      {/* COMPOSITOR O BANNER DE RESEÑA PROPIA */}
      {hasReview && !editingOwnReview ? (
        <View style={styles.ownReviewBanner}>
          <View style={styles.ownReviewBannerLeft}>
            <Ionicons
              name="checkmark-circle"
              size={20}
              color="#22C55E"
            />
            <Text style={styles.ownReviewBannerText}>
              Ya compartiste tu opinión
            </Text>
          </View>

          <TouchableOpacity
            style={styles.editOwnButton}
            activeOpacity={0.8}
            onPress={() => setEditingOwnReview(true)}
          >
            <Ionicons name="create-outline" size={15} color="#C4B5FD" />
            <Text style={styles.editOwnButtonText}>Editar</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {showComposer && (
        <View style={styles.composerCard}>
          <Text style={styles.composerLabel}>
            {hasReview
              ? "Edita tu reseña"
              : "Comparte tu experiencia"}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="¿Qué te pareció el ambiente, la atención o los precios?"
            placeholderTextColor="#71717A"
            value={reviewText}
            onChangeText={setReviewText}
            multiline
            textAlignVertical="top"
          />

          {/* TIRA HORIZONTAL DE FOTOS A SUBIR */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.photosStrip}
          >
            <TouchableOpacity
              style={styles.addPhotoTile}
              activeOpacity={0.8}
              onPress={pickImages}
            >
              <Animated.View
                style={{
                  transform: [{ scale: pulse }],
                }}
              >
                <Ionicons
                  name="camera-outline"
                  size={24}
                  color="#A78BFA"
                />
              </Animated.View>
              <Text style={styles.addPhotoTileText}>
                {photos.length > 0
                  ? `${photos.length}/10`
                  : "Fotos"}
              </Text>
            </TouchableOpacity>

            {photos.map((photo, index) => (
              <View
                key={`${photo.uri}-${index}`}
                style={styles.previewContainer}
              >
                <Image
                  source={{ uri: photo.uri }}
                  style={styles.preview}
                />

                <TouchableOpacity
                  style={styles.removePreviewButton}
                  onPress={() => removePreviewPhoto(index)}
                >
                  <Ionicons
                    name="close"
                    size={14}
                    color="#FFFFFF"
                  />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>

          <View style={styles.composerActions}>
            <TouchableOpacity
              style={styles.submitButton}
              activeOpacity={0.85}
              onPress={async () => {
                await submitReview(photos);
                setPhotos([]);
                setEditingOwnReview(false);
              }}
            >
              <Text style={styles.submitButtonText}>
                {hasReview ? "Guardar cambios" : "Publicar reseña"}
              </Text>
            </TouchableOpacity>

            {hasReview && (
              <View style={styles.secondaryActionsRow}>
                <TouchableOpacity
                  onPress={() => {
                    setPhotos([]);
                    setEditingOwnReview(false);
                  }}
                >
                  <Text style={styles.cancelEditText}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    deleteReview();
                    setEditingOwnReview(false);
                  }}
                >
                  <Text style={styles.deleteButtonText}>
                    Eliminar mi reseña
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      )}

      {/* VISOR DE FOTOS */}
      <PhotoViewer
        visible={viewerVisible}
        images={viewerImages}
        imageIndex={selectedImage}
        onRequestClose={() => setViewerVisible(false)}
      />

      {/* LISTA DE RESEÑAS */}
      {reviews.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={28}
            color="#71717A"
          />
          <Text style={styles.emptyTitle}>
            Aún no hay reseñas
          </Text>
          <Text style={styles.emptySubtitle}>
            Sé el primero en contar cómo te fue en este lugar.
          </Text>
        </View>
      ) : (
        reviews.map((review) => {
          const isMine =
            user?.user_id &&
            Number(review.user_id) === Number(user.user_id);

          return (
            <View
              key={review.review_id}
              style={[
                styles.reviewCard,
                isMine && styles.reviewCardMine,
              ]}
            >
              {/* CABECERA AUTOR + FECHA */}
              <View style={styles.reviewHeader}>
                <View
                  style={[
                    styles.avatar,
                    isMine && styles.avatarMine,
                  ]}
                >
                  <Text style={styles.avatarText}>
                    {getInitials(review.name)}
                  </Text>
                </View>

                <View style={styles.authorMeta}>
                  <View style={styles.authorNameRow}>
                    <Text
                      style={styles.reviewAuthor}
                      numberOfLines={1}
                    >
                      {review.name}
                    </Text>

                    {isMine && (
                      <View style={styles.mineBadge}>
                        <Text style={styles.mineBadgeText}>Tú</Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.reviewDate}>
                    {formatRelativeDate(review.created_at)}
                  </Text>
                </View>
              </View>

              {/* COMENTARIO */}
              {review.comment ? (
                <Text style={styles.reviewText}>
                  {review.comment}
                </Text>
              ) : null}

              {/* GALERÍA DE FOTOS DE LA RESEÑA */}
              {review.photos && review.photos.length > 0 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.photosRow}
                >
                  {review.photos.map((photo, index) => (
                    <View
                      key={photo.photo_id}
                      style={styles.photoContainer}
                    >
                      <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={() =>
                          openPhotoViewer(review.photos, index)
                        }
                      >
                        <Image
                          source={{
                            uri: photo.image_url.startsWith("http")
                              ? photo.image_url
                              : `${API_URL}${photo.image_url}`,
                          }}
                          style={styles.reviewPhoto}
                        />
                      </TouchableOpacity>

                      {isMine && (
                        <TouchableOpacity
                          style={styles.deletePhotoButton}
                          onPress={() =>
                            removePhoto(photo.photo_id)
                          }
                        >
                          <Ionicons
                            name="close"
                            size={13}
                            color="#FFFFFF"
                          />
                        </TouchableOpacity>
                      )}
                    </View>
                  ))}
                </ScrollView>
              )}

              {/* PIE CON LIKE */}
              <View style={styles.reviewFooter}>
                <LikeButton
                  liked={review.liked}
                  likes={review.likes}
                  onPress={() => toggleLike(review.review_id)}
                />
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    marginBottom: 30,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },

  countBadge: {
    backgroundColor: "#27272A",
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 12,
  },

  countBadgeText: {
    color: "#D4D4D8",
    fontSize: 12,
    fontWeight: "700",
  },

  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(251,191,36,0.12)",
    borderWidth: 1,
    borderColor: "rgba(251,191,36,0.35)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },

  ratingPillText: {
    color: "#FBBF24",
    fontSize: 13,
    fontWeight: "700",
  },

  ownReviewBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#161618",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "rgba(34,197,94,0.3)",
  },

  ownReviewBannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  ownReviewBannerText: {
    color: "#E4E4E7",
    fontSize: 13,
    fontWeight: "600",
  },

  editOwnButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(124,58,237,0.16)",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 4,
  },

  editOwnButtonText: {
    color: "#C4B5FD",
    fontSize: 12,
    fontWeight: "700",
  },

  composerCard: {
    backgroundColor: "#161618",
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },

  composerLabel: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 10,
  },

  input: {
    backgroundColor: "#0F0F11",
    color: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    minHeight: 84,
    fontSize: 14,
    lineHeight: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    marginBottom: 12,
  },

  photosStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 2,
    marginBottom: 14,
  },

  addPhotoTile: {
    width: 68,
    height: 68,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "rgba(124,58,237,0.6)",
    borderStyle: "dashed",
    backgroundColor: "rgba(124,58,237,0.08)",
    justifyContent: "center",
    alignItems: "center",
    gap: 3,
  },

  addPhotoTileText: {
    color: "#C4B5FD",
    fontSize: 11,
    fontWeight: "700",
  },

  previewContainer: {
    position: "relative",
  },

  preview: {
    width: 68,
    height: 68,
    borderRadius: 14,
  },

  removePreviewButton: {
    position: "absolute",
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
  },

  composerActions: {
    gap: 10,
  },

  submitButton: {
    backgroundColor: "#7C3AED",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },

  submitButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },

  secondaryActionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 4,
  },

  cancelEditText: {
    color: "#A1A1AA",
    fontSize: 13,
    fontWeight: "600",
  },

  deleteButtonText: {
    color: "#EF4444",
    fontSize: 13,
    fontWeight: "700",
  },

  emptyCard: {
    backgroundColor: "#161618",
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },

  emptyTitle: {
    color: "#E4E4E7",
    fontSize: 15,
    fontWeight: "700",
    marginTop: 8,
  },

  emptySubtitle: {
    color: "#71717A",
    fontSize: 13,
    textAlign: "center",
    marginTop: 4,
  },

  reviewCard: {
    backgroundColor: "#161618",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },

  reviewCardMine: {
    borderColor: "rgba(124,58,237,0.35)",
  },

  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#27272A",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  avatarMine: {
    backgroundColor: "rgba(124,58,237,0.22)",
    borderWidth: 1,
    borderColor: "#7C3AED",
  },

  avatarText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  authorMeta: {
    flex: 1,
  },

  authorNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  reviewAuthor: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },

  mineBadge: {
    backgroundColor: "rgba(124,58,237,0.22)",
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: 6,
  },

  mineBadgeText: {
    color: "#C4B5FD",
    fontSize: 10,
    fontWeight: "700",
  },

  reviewDate: {
    color: "#71717A",
    fontSize: 12,
    marginTop: 2,
  },

  reviewText: {
    color: "#E4E4E7",
    fontSize: 14,
    lineHeight: 21,
  },

  photosRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },

  photoContainer: {
    position: "relative",
  },

  reviewPhoto: {
    width: 84,
    height: 84,
    borderRadius: 12,
  },

  deletePhotoButton: {
    position: "absolute",
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
  },

  reviewFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
    flexDirection: "row",
    alignItems: "center",
  },
});