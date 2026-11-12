import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  StatusBar,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import HomeSearchBar from "../components/home/HomeSearchBar";
import HomeMap from "../components/home/HomeMap";
import NearbyStores from "../components/home/NearbyStoresSection";
import FeaturedStoresSection from "../components/home/FeaturedStoresSection";
import TopRatedStoresSection from "../components/home/TopRatedStoresSection";
import EventsSection from "../components/home/EventsSection";
import { useLocation } from "../context/LocationContext";
import API_URL from "../config/api";

export default function HomeScreen({ navigation }) {
  const { location, loadingLocation, refreshLocation } = useLocation();

  const [stores, setStores] = useState([]);
  const [loadingStores, setLoadingStores] = useState(false);

  // =====================================================
  // UBICACIÓN
  // =====================================================
  useEffect(() => {
    if (!location) return;
    loadNearbyStores();
  }, [location]);

  // =====================================================
  // CARGAR ESTABLECIMIENTOS (ORDENADOS POR POSTGIS)
  // =====================================================
  const loadNearbyStores = async () => {
    try {
      setLoadingStores(true);

      const params = new URLSearchParams();
      if (location?.latitude && location?.longitude) {
        params.append("lat", String(location.latitude));
        params.append("lng", String(location.longitude));
      }

      const url = `${API_URL}/stores/search?${params.toString()}`;
      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) throw new Error("Error cargando establecimientos");

      setStores(data);
    } catch (error) {
      console.error("❌ HOME STORES ERROR:", error);
      setStores([]);
    } finally {
      setLoadingStores(false);
    }
  };

  // =====================================================
  // ACCIONES
  // =====================================================
  const handleStorePress = (store) => {
    navigation.navigate("StoreDetails", { store });
  };

  // =====================================================
  // LOADING LOCATION
  // =====================================================
  if (loadingLocation) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFFFFF" />
        <Text style={styles.loadingText}>Obteniendo tu ubicación...</Text>
      </View>
    );
  }

  // =====================================================
  // HOME
  // =====================================================
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* =========================
            MAPA
        ========================= */}
        <HomeMap
          location={location}
          stores={stores}
          onRefreshLocation={refreshLocation}
          onStorePress={handleStorePress}
        />

        {/* =========================
            BUSCADOR
        ========================= */}
        <HomeSearchBar
          onPress={() =>
            navigation.navigate("MainTabs", {
              screen: "Buscar",
            })
          }
        />

        {/* =========================
            CONTENIDO
        ========================= */}
        <View style={styles.bottomSheetCard}>
          {/* Indicador de Arrastre / Drag Handle */}
          <View style={styles.dragHandleContainer}>
            <View style={styles.dragHandleActive} />
            <View style={styles.dragHandleInactive} />
          </View>



          {loadingStores && (
            <ActivityIndicator
              size="small"
              color="#7C3AED"
              style={styles.loader}
            />
          )}

          {/* Secciones de Tiendas y Eventos */}
          <NearbyStores
            stores={stores}
            userLocation={location}
            onStorePress={handleStorePress}
            navigation={navigation}
          />

          <FeaturedStoresSection
            stores={stores}
            onStorePress={handleStorePress}
            navigation={navigation}
          />

          <TopRatedStoresSection
            stores={stores}
            onStorePress={handleStorePress}
            navigation={navigation}
          />

          <EventsSection
            navigation={navigation}
            onEventPress={(event) => console.log("🎟️ EVENT PRESS:", event)}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// =====================================================
// STYLES
// =====================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D0D0D",
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: "#0D0D0D",
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    color: "#999",
    marginTop: 15,
    fontSize: 15,
  },

  /* Tarjeta Inferior Estilo BottomSheet */
  bottomSheetCard: {
    backgroundColor: "#0F0F14",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -20, // Solapa ligeramente el mapa para el efecto de curva
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 90,
  },

  /* Barra de arrastre (Drag Handle) */
  dragHandleContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    gap: 4,
  },

  dragHandleActive: {
    width: 24,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#7C3AED", // Púrpura SKODI
  },

  dragHandleInactive: {
    width: 24,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#2A2A38",
  },

  loader: {
    marginVertical: 20,
  },
});