import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
  StyleSheet,
  ActivityIndicator,
  Image,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import API_URL from "../config/api";
import ExploreCategoriesSection from "../components/home/ExploreCategoriesSection";

export default function SearchScreen({ navigation, route }) {
  const initialQuery = route?.params?.query || "";

    const [query, setQuery] = useState(initialQuery);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const suggestions = stores.slice(0, 5);

  const showSuggestions =
    isFocused &&
    query.trim().length >= 2 &&
    suggestions.length > 0;

  function handleSuggestionPress(store) {
    setIsFocused(false);
    Keyboard.dismiss();

    navigation.navigate("StoreDetails", {
      store,
    });
  }

  function dismissSuggestions() {
    setIsFocused(false);
    Keyboard.dismiss();
  }

  // =====================================================
  // BÚSQUEDA
  // =====================================================
  useEffect(() => {
    if (!query.trim()) {
      setStores([]);
      return;
    }

    const timeout = setTimeout(() => {
      searchStores();
    }, 400);

    return () => {
      clearTimeout(timeout);
    };
  }, [query]);

  const searchStores = async () => {
    try {
      setLoading(true);

      const url = `${API_URL}/stores/search?q=${encodeURIComponent(
        query.trim()
      )}`;

      console.log("🔎 GLOBAL SEARCH:", url);

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Error buscando establecimientos"
        );
      }

      setStores(data);
    } catch (error) {
      console.error("❌ ERROR SEARCH:", error);
      setStores([]);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // CATEGORÍA
  // =====================================================
  const handleCategoryPress = (category) => {
    setQuery(category);
  };

  // =====================================================
  // STORE
  // =====================================================
  const renderStore = ({ item }) => {
    // Misma lógica de extracción de imagen usada en NearbyStoreSection
    const rawImage =
      item.images?.find(
        (img) => img.is_primary === true || img.image_type === "cover"
      )?.image_url ||
      item.images?.[0]?.image_url ||
      item.image_url ||
      null;

    const imageUrl =
      rawImage && rawImage.startsWith("http")
        ? rawImage
        : rawImage
        ? `${API_URL}${rawImage}`
        : null;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.85}
        onPress={() =>
          navigation.navigate("StoreDetails", {
            store: item,
          })
        }
      >
        {/* Contenedor de Imagen o Icono Fallback */}
        <View style={styles.imageContainer}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.coverImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons
                name="storefront-outline"
                size={42}
                color="#555"
              />
            </View>
          )}
        </View>

        {/* Detalles de la Tienda */}
        <View style={styles.cardInfo}>
          <Text style={styles.name}>{item.name}</Text>

          {item.category_name && (
            <Text style={styles.category}>{item.category_name}</Text>
          )}

          {item.address && (
            <Text style={styles.address}>{item.address}</Text>
          )}

          {item.locality_name && (
            <Text style={styles.location}>
              {item.locality_name}
              {item.neighborhood_name ? ` · ${item.neighborhood_name}` : ""}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

    return (
    <TouchableWithoutFeedback onPress={dismissSuggestions}>
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

      <FlatList
        data={stores}
        keyExtractor={(item) => String(item.store_id)}
        renderItem={renderStore}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            {/* =========================
                BUSCADOR
            ========================= */}
                        <View style={styles.searchWrapper}>

              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={"Buscar lugares, barrios, categorías..."}
                placeholderTextColor="#777"
                autoFocus
                onFocus={() => setIsFocused(true)}
                style={styles.input}
              />

              {showSuggestions && (

                <View style={styles.suggestionsContainer}>

                  {suggestions.map((item) => (

                    <TouchableOpacity
                      key={String(item.store_id)}
                      style={styles.suggestionItem}
                      activeOpacity={0.7}
                      onPress={() => handleSuggestionPress(item)}
                    >

                      <Ionicons
                        name="storefront-outline"
                        size={18}
                        color="#7C3AED"
                      />

                      <View style={styles.suggestionTextContainer}>

                        <Text
                          style={styles.suggestionName}
                          numberOfLines={1}
                        >
                          {item.name}
                        </Text>

                        {item.category_name && (

                          <Text
                            style={styles.suggestionCategory}
                            numberOfLines={1}
                          >
                            {item.category_name}
                          </Text>

                        )}

                      </View>

                    </TouchableOpacity>

                  ))}

                </View>

              )}

            </View>

            {/* =========================
                CATEGORÍAS
            ========================= */}
            <ExploreCategoriesSection
              onCategoryPress={handleCategoryPress}
            />

            {/* =========================
                LOADING
            ========================= */}
            {loading && (
              <ActivityIndicator
                size="small"
                color="#FFFFFF"
                style={styles.loader}
              />
            )}

            {/* =========================
                SIN RESULTADOS
            ========================= */}
            {!loading && query.trim() !== "" && stores.length === 0 && (
              <Text style={styles.empty}>
                No encontramos establecimientos.
              </Text>
            )}

            {/* =========================
                RESULTADOS
            ========================= */}
            {stores.length > 0 && (
              <Text style={styles.resultsTitle}>Resultados</Text>
            )}
          </View>
        }
                contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
    </TouchableWithoutFeedback>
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

  listContent: {
    padding: 16,
    paddingBottom: 90, // Margen inferior amplio
  },

    searchWrapper: {
    position: "relative",
    zIndex: 10,
    marginBottom: 8,
  },

  input: {
    height: 52,
    backgroundColor: "#171717",
    borderRadius: 14,
    paddingHorizontal: 16,
    color: "#FFFFFF",
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#252525",
  },

  suggestionsContainer: {
    position: "absolute",
    top: 58,
    left: 0,
    right: 0,
    backgroundColor: "#171717",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#252525",
    overflow: "hidden",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },

  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#222222",
  },

  suggestionTextContainer: {
    flex: 1,
  },

  suggestionName: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  suggestionCategory: {
    color: "#7C3AED",
    fontSize: 12,
    marginTop: 2,
  },

  loader: {
    marginTop: 20,
  },

  empty: {
    color: "#777",
    textAlign: "center",
    marginTop: 30,
    marginBottom: 20,
    fontSize: 15,
  },

  resultsTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginTop: 28,
    marginBottom: 4,
  },

  /* Card e Imagen */
  card: {
    backgroundColor: "#171717",
    borderRadius: 18,
    marginTop: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },

  imageContainer: {
    height: 145,
    backgroundColor: "#111",
  },

  coverImage: {
    width: "100%",
    height: "100%",
  },

  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#111",
  },

  cardInfo: {
    padding: 14,
  },

  name: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },

  category: {
    color: "#7C3AED", // Color Púrpura Spotio
    fontSize: 13,
    marginTop: 4,
    fontWeight: "600",
  },

  address: {
    color: "#888888",
    fontSize: 13,
    marginTop: 6,
  },

  location: {
    color: "#666666",
    fontSize: 12,
    marginTop: 4,
  },
});