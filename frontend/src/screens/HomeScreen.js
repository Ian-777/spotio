import React, {
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import HomeSearchBar
  from "../components/home/HomeSearchBar";

import HomeMap
  from "../components/home/HomeMap";

import NearbyStores
  from "../components/home/NearbyStoresSection";

import FeaturedStoresSection
  from "../components/home/FeaturedStoresSection";

import ExploreCategoriesSection
  from "../components/home/ExploreCategoriesSection";

import TopRatedStoresSection
  from "../components/home/TopRatedStoresSection";

import EventsSection
  from "../components/home/EventsSection";

import {
  useLocation,
} from "../context/LocationContext";

import API_URL from "../config/api";

export default function HomeScreen({
  navigation,
}) {

  const {
    location,
    loadingLocation,
    refreshLocation,
  } = useLocation();

  const [
    stores,
    setStores,
  ] = useState([]);

  const [
    loadingStores,
    setLoadingStores,
  ] = useState(false);


  // =====================================================
  // UBICACIÓN
  // =====================================================

  useEffect(() => {

    console.log(
      "📍 HOME LOCATION:",
      location
    );

    console.log(
      "📍 HOME LOADING LOCATION:",
      loadingLocation
    );

    if (!location) {
      console.log(
        "⚠️ HOME: todavía no tenemos ubicación"
      );

      return;
    }

    loadNearbyStores();

  }, [location]);


  // =====================================================
  // CARGAR ESTABLECIMIENTOS
  // =====================================================

  const loadNearbyStores =
    async () => {

      try {

        setLoadingStores(true);

        const url =
          `${API_URL}/stores/search`;

        console.log(
          "🔎 HOME STORES URL:",
          url
        );

        console.log(
          "📍 HOME USER LOCATION:",
          location
        );


        const response =
          await fetch(url);


        console.log(
          "📡 HOME STORES STATUS:",
          response.status
        );


        const data =
          await response.json();





        if (!response.ok) {

          throw new Error(
            "Error cargando establecimientos"
          );

        }


        console.log(
          "🏪 HOME STORES COUNT:",
          data.length
        );


        if (Array.isArray(data)) {

          data.forEach(
            (store, index) => {

              console.log(
                `🏪 STORE ${index}:`,
                {
                  store_id:
                    store.store_id,

                  name:
                    store.name,

                  latitude:
                    store.latitude,

                  longitude:
                    store.longitude,

                  city:
                    store.city_name,

                  locality:
                    store.locality_name,

                  neighborhood:
                    store.neighborhood_name,
                }
              );

            }
          );

        }


        setStores(data);

      } catch (error) {

        console.error(
          "❌ HOME STORES ERROR:",
          error
        );

        setStores([]);

      } finally {

        setLoadingStores(false);

      }

    };


  // =====================================================
  // STORE PRESS
  // =====================================================

  const handleStorePress =
    (store) => {

      navigation.navigate(
        "StoreDetails",
        {
          store,
        }
      );

    };


  // =====================================================
  // CATEGORY ICONS
  // =====================================================  
  const handleCategoryPress = (category) => {

    navigation.navigate(
      "Search",
      {
        query: category,
      }
    );

  };


  // =====================================================
  // LOADING LOCATION
  // =====================================================

  if (loadingLocation) {

    return (

      <View
        style={
          styles.loadingContainer
        }
      >

        <ActivityIndicator
          size="large"
          color="#FFFFFF"
        />

        <Text
          style={
            styles.loadingText
          }
        >
          Obteniendo tu ubicación...
        </Text>

      </View>

    );

  }


  // =====================================================
  // HOME
  // =====================================================




  return (

    <View
      style={styles.container}
    >

      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
      >

        {/* =========================
            MAPA
        ========================= */}

        <HomeMap
          location={location}

          stores={stores}

          onRefreshLocation={
            refreshLocation
          }

          onStorePress={
            handleStorePress
          }
        />


        {/* =========================
            BUSCADOR
        ========================= */}

        <HomeSearchBar
          onPress={() =>
            navigation.navigate(
              "MainTabs",
              {
                screen: "Buscar",
              }
            )
          }
        />


        {/* =========================
            CONTENIDO
        ========================= */}

        <View
          style={styles.content}
        >

          <Text
            style={styles.title}
          >
            Descubre Spotio
          </Text>


          <Text
            style={styles.subtitle}
          >
            Lugares cerca de ti
          </Text>


          {loadingStores && (

            <ActivityIndicator
              size="small"
              color="#FFFFFF"
              style={
                styles.loader
              }
            />

          )}


          {!loadingStores &&
            stores.length === 0 && (

              <Text
                style={styles.empty}
              >
                No encontramos
                establecimientos
                cerca de ti.
              </Text>

            )}


          {!loadingStores &&
            stores.length > 0 && (

              <Text
                style={styles.count}
              >
                {stores.length} lugares
                encontrados
              </Text>

            )}

          <NearbyStores
            stores={stores}
            userLocation={location}
            onStorePress={handleStorePress}
          />

          <FeaturedStoresSection
            stores={stores}
            onStorePress={handleStorePress}
          />

          <ExploreCategoriesSection
            onCategoryPress={handleCategoryPress}
          />

          <TopRatedStoresSection
            stores={stores}
            onStorePress={handleStorePress}
          />

          <EventsSection
            onEventPress={(event) => {
              console.log(
                "🎟️ EVENT PRESS:",
                event
              );
            }}
          />

        </View>

      </ScrollView>

    </View>

  );

}


// =====================================================
// STYLES
// =====================================================

const styles =
  StyleSheet.create({

    container: {
      flex: 1,
      backgroundColor:
        "#0D0D0D",
    },


    loadingContainer: {
      flex: 1,

      backgroundColor:
        "#0D0D0D",

      alignItems:
        "center",

      justifyContent:
        "center",
    },


    loadingText: {
      color:
        "#999",

      marginTop:
        15,

      fontSize:
        15,
    },


    content: {
      padding:
        20,

      paddingBottom:
        50,
    },


    title: {
      color:
        "#FFFFFF",

      fontSize:
        28,

      fontWeight:
        "bold",

      marginBottom:
        6,
    },


    subtitle: {
      color:
        "#999",

      fontSize:
        16,

      marginBottom:
        20,
    },


    loader: {
      marginVertical:
        20,
    },


    empty: {
      color:
        "#777",

      fontSize:
        15,

      lineHeight:
        22,

      marginTop:
        20,
    },


    count: {
      color:
        "#777",

      fontSize:
        14,

      marginTop:
        10,
    },

  });