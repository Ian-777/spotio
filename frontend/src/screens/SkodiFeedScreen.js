import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Modal,
  Alert,
  RefreshControl,
} from "react-native";

import { Ionicons, FontAwesome } from "@expo/vector-icons";
import QRCode from "react-native-qrcode-svg";

import API_URL from "../config/api";
import { AuthContext } from "../context/AuthContext";
import {
  getProFeed,
  createReservation,
} from "../services/proFeedService";
import StoreVideoPlayer from "../components/common/StoreVideoPlayer";

const { width } = Dimensions.get("window");
const CARD_MEDIA_WIDTH = width - 24;

function resolveMediaUrl(url) {
  if (!url) return null;
  return url.startsWith("http") ? url : `${API_URL}${url}`;
}

export default function SkodiFeedScreen({ navigation }) {
  const { userToken } = useContext(AuthContext);

  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Controla qué tarjeta tiene el video visible en pantalla
  const [activeStoreId, setActiveStoreId] = useState(null);

  // Modal de reserva / QR
  const [reservingStoreId, setReservingStoreId] = useState(null);
  const [reservationModalVisible, setReservationModalVisible] = useState(false);
  const [activeReservation, setActiveReservation] = useState(null);

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 60,
  }).current;

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems && viewableItems.length > 0) {
      setActiveStoreId(viewableItems[0].item.store_id);
    }
  }).current;

  const loadFeed = useCallback(async () => {
    try {
      const data = await getProFeed();
      setStores(Array.isArray(data) ? data : []);
      if (Array.isArray(data) && data.length > 0) {
        setActiveStoreId((prev) => prev ?? data[0].store_id);
      }
    } catch (error) {
      console.log("ERROR PRO FEED:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  async function handleRefresh() {
    setRefreshing(true);
    await loadFeed();
  }

  async function handleReserve(store) {
    if (!userToken) {
      Alert.alert(
        "Inicia sesión",
        "Necesitas iniciar sesión para generar tu código de descuento."
      );
      return;
    }

    try {
      setReservingStoreId(store.store_id);
      const data = await createReservation(userToken, store.store_id);
      setActiveReservation(data.reservation);
      setReservationModalVisible(true);
    } catch (error) {
      Alert.alert("Error", error.message || "No se pudo generar la reserva.");
    } finally {
      setReservingStoreId(null);
    }
  }

  function renderMediaSlide(store, isStoreVisible) {
    const videoUrl = resolveMediaUrl(store.video_url);
    const images = Array.isArray(store.images) ? store.images : [];

    const slides = [];
    if (videoUrl) {
      slides.push({ id: `video-${store.store_id}`, isVideo: true, url: videoUrl });
    }
    images.forEach((img, idx) => {
      const url = resolveMediaUrl(img.image_url);
      if (url) {
        slides.push({
          id: `img-${img.image_id || idx}`,
          isVideo: false,
          url,
        });
      }
    });

    if (slides.length === 0) {
      return (
        <View style={[styles.mediaItem, styles.mediaPlaceholder]}>
          <Ionicons name="images-outline" size={40} color="#52525B" />
        </View>
      );
    }

    return (
      <FlatList
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        data={slides}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          if (item.isVideo) {
            return (
              <View style={styles.mediaItem}>
                {isStoreVisible ? (
                  <StoreVideoPlayer
                    uri={item.url}
                    autoPlay
                    style={styles.videoPlayer}
                  />
                ) : (
                  <View style={[styles.mediaItem, styles.videoPausedBox]}>
                    <Ionicons name="play-circle" size={48} color="#C4B5FD" />
                  </View>
                )}
              </View>
            );
          }

          return (
            <Image
              source={{ uri: item.url }}
              style={styles.mediaItem}
              resizeMode="cover"
            />
          );
        }}
      />
    );
  }

  function renderStoreCard({ item: store }) {
    const isVisible = activeStoreId === store.store_id;
    const discount = Number(store.discount_percent || 0);
    const reviews = Array.isArray(store.recent_reviews)
      ? store.recent_reviews
      : [];
    const isReserving = reservingStoreId === store.store_id;

    return (
      <View style={styles.card}>
        {/* Header de la tienda */}
        <View style={styles.cardHeader}>
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={0.8}
            onPress={() =>
              navigation?.navigate("StoreDetails", {
                store_id: store.store_id,
              })
            }
          >
            <View style={styles.titleRow}>
              <Text style={styles.storeName} numberOfLines={1}>
                {store.name}
              </Text>
              <View style={styles.proBadge}>
                <Ionicons name="sparkles" size={11} color="#C4B5FD" />
                <Text style={styles.proBadgeText}>PRO</Text>
              </View>
            </View>

            {store.address ? (
              <Text style={styles.address} numberOfLines={1}>
                {store.address}
              </Text>
            ) : null}
          </TouchableOpacity>

          {discount > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountBadgeText}>{discount}% OFF</Text>
            </View>
          )}
        </View>

        {/* Media (Video + Imágenes) */}
        <View style={styles.mediaWrapper}>
          {renderMediaSlide(store, isVisible)}
        </View>

        {/* Rating y Beneficio */}
        <View style={styles.body}>
          <View style={styles.statsRow}>
            <View style={styles.ratingBox}>
              <FontAwesome name="star" size={14} color="#FACC15" />
              <Text style={styles.ratingText}>
                {Number(store.average_rating || 0).toFixed(1)}
              </Text>
              <Text style={styles.ratingCount}>
                ({store.total_ratings || 0})
              </Text>
            </View>

            {store.total_reservations > 0 && (
              <Text style={styles.reservedCount}>
                {store.total_reservations} reservas
              </Text>
            )}
          </View>

          {store.discount_label ? (
            <Text style={styles.discountLabel}>
              🎁 {store.discount_label}
            </Text>
          ) : null}

          {/* Reseñas destacadas */}
          {reviews.length > 0 && (
            <View style={styles.reviewsBox}>
              {reviews.slice(0, 2).map((rev) => (
                <Text
                  key={rev.review_id}
                  style={styles.reviewLine}
                  numberOfLines={2}
                >
                  <Text style={styles.reviewAuthor}>{rev.user_name}: </Text>
                  {rev.comment}
                </Text>
              ))}
            </View>
          )}

          {/* Botones de acción */}
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.secondaryButton}
              activeOpacity={0.85}
              onPress={() =>
                navigation?.navigate("StoreDetails", {
                  store_id: store.store_id,
                })
              }
            >
              <Text style={styles.secondaryButtonText}>Ver lugar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.primaryButton}
              activeOpacity={0.85}
              disabled={isReserving}
              onPress={() => handleReserve(store)}
            >
              {isReserving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="qr-code-outline" size={17} color="#FFFFFF" />
                  <Text style={styles.primaryButtonText}>
                    {discount > 0 ? `Reservar ${discount}% OFF` : "Reservar"}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#7C3AED" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topHeader}>
        <Text style={styles.headerTitle}>SKODI Destacados</Text>
        <Text style={styles.headerSubtitle}>
          Lugares Pro con descuentos y reservas exclusivas
        </Text>
      </View>

      <FlatList
        data={stores}
        keyExtractor={(item) => `pro-store-${item.store_id}`}
        renderItem={renderStoreCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#7C3AED"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="sparkles-outline" size={40} color="#71717A" />
            <Text style={styles.emptyText}>
              Pronto verás aquí los mejores lugares Pro con descuentos exclusivos.
            </Text>
          </View>
        }
      />

      {/* =========================
          MODAL DE CÓDIGO QR / PIN
      ========================= */}
      <Modal
        visible={reservationModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setReservationModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setReservationModalVisible(false)}
            >
              <Ionicons name="close" size={22} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.modalEyebrow}>RESERVA GENERADA</Text>
            <Text style={styles.modalStoreName}>
              {activeReservation?.store_name}
            </Text>

            {Number(activeReservation?.discount_percent || 0) > 0 && (
              <View style={styles.modalDiscountPill}>
                <Text style={styles.modalDiscountText}>
                  {activeReservation.discount_percent}% DE DESCUENTO
                </Text>
              </View>
            )}

            <View style={styles.qrWrapper}>
              {activeReservation?.pin_code && (
                <QRCode
                  value={activeReservation.pin_code}
                  size={170}
                  backgroundColor="#FFFFFF"
                  color="#0D0D0D"
                />
              )}
            </View>

            <Text style={styles.pinLabel}>PIN de verificación</Text>
            <Text style={styles.pinCode}>{activeReservation?.pin_code}</Text>

            <Text style={styles.modalHint}>
              Presenta este código QR o PIN al llegar al establecimiento para
              redimir tu beneficio. Válido por 6 horas.
            </Text>

            <TouchableOpacity
              style={styles.modalDoneButton}
              onPress={() => setReservationModalVisible(false)}
            >
              <Text style={styles.modalDoneText}>Listo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D0D0D",
  },
  centerContainer: {
    flex: 1,
    backgroundColor: "#0D0D0D",
    justifyContent: "center",
    alignItems: "center",
  },
  topHeader: {
    paddingTop: 54,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: "#A1A1AA",
    fontSize: 13,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 110,
    gap: 16,
  },
  card: {
    backgroundColor: "#16161A",
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  storeName: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    flexShrink: 1,
  },
  proBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(124,58,237,0.22)",
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  proBadgeText: {
    color: "#C4B5FD",
    fontSize: 10,
    fontWeight: "800",
  },
  address: {
    color: "#A1A1AA",
    fontSize: 12,
    marginTop: 2,
  },
  discountBadge: {
    backgroundColor: "#7C3AED",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  discountBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  mediaWrapper: {
    height: 280,
    backgroundColor: "#0A0A0A",
  },
  mediaItem: {
    width: CARD_MEDIA_WIDTH,
    height: 280,
  },
  videoPlayer: {
    width: "100%",
    height: "100%",
  },
  videoPausedBox: {
    backgroundColor: "#111115",
    justifyContent: "center",
    alignItems: "center",
  },
  mediaPlaceholder: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#111115",
  },
  body: {
    padding: 14,
    gap: 10,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ratingBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  ratingText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  ratingCount: {
    color: "#A1A1AA",
    fontSize: 13,
  },
  reservedCount: {
    color: "#C4B5FD",
    fontSize: 12,
    fontWeight: "600",
  },
  discountLabel: {
    color: "#E4E4E7",
    fontSize: 13,
  },
  reviewsBox: {
    gap: 4,
    backgroundColor: "#1E1E24",
    borderRadius: 12,
    padding: 10,
  },
  reviewLine: {
    color: "#D4D4D8",
    fontSize: 12,
    lineHeight: 17,
  },
  reviewAuthor: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  secondaryButton: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#3F3F46",
    backgroundColor: "#1E1E24",
    justifyContent: "center",
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  primaryButton: {
    flex: 1.4,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#7C3AED",
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  emptyBox: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 30,
    gap: 12,
  },
  emptyText: {
    color: "#A1A1AA",
    fontSize: 14,
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.78)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#18181D",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(124,58,237,0.4)",
  },
  modalClose: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalEyebrow: {
    color: "#A78BFA",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 4,
  },
  modalStoreName: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 10,
  },
  modalDiscountPill: {
    backgroundColor: "#7C3AED",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginBottom: 18,
  },
  modalDiscountText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  qrWrapper: {
    padding: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    marginBottom: 16,
  },
  pinLabel: {
    color: "#A1A1AA",
    fontSize: 12,
  },
  pinCode: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 2,
    marginTop: 2,
    marginBottom: 10,
  },
  modalHint: {
    color: "#A1A1AA",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 18,
  },
  modalDoneButton: {
    width: "100%",
    height: 46,
    borderRadius: 12,
    backgroundColor: "#7C3AED",
    justifyContent: "center",
    alignItems: "center",
  },
  modalDoneText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});