import React, {
  useContext,
  useEffect,
  useState,
} from "react";

import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import { AuthContext } from "../context/AuthContext";
import { getStoreById } from "../services/storesService";

import StoreHeader from "../components/store/StoreHeader";
import RatingSection from "../components/store/RatingSection";
import StoreQuickStatus from "../components/store/StoreQuickStatus";
import StoreInfo from "../components/store/StoreInfo";
import StoreMap from "../components/store/StoreMap";
import ReviewSection from "../components/store/ReviewSection";
import StoreContact from "../components/store/StoreContact";
import StoreHours from "../components/store/StoreHours";
import StoreTags from "../components/store/StoreTags";

export default function StoreDetailsScreen({
  route,
}) {
  const initialStore = route.params?.store || null;
  const storeId = route.params?.store_id || initialStore?.store_id;

  const { user } = useContext(AuthContext);

  const [store, setStore] = useState(initialStore);
  const [loading, setLoading] = useState(!initialStore);

  useEffect(() => {
    if (!storeId) return;

    let mounted = true;
    (async () => {
      try {
        const freshStore = await getStoreById(storeId);
        if (mounted && freshStore) {
          setStore(freshStore);
        }
      } catch (error) {
        console.log("ERROR FETCH STORE DETAILS:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [storeId]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#7C3AED" />
      </View>
    );
  }

  if (!store) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>
          No se pudo encontrar este establecimiento.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <StoreHeader
        store={store}
        user={user}
      />

      <View style={styles.content}>
        <RatingSection
          store={store}
          user={user}
        />

        <StoreQuickStatus
          store={store}
        />

        <StoreInfo
          store={store}
        />

        <StoreTags
          store={store}
        />

        <StoreHours
          store={store}
        />

        <StoreContact
          store={store}
        />

        <StoreMap
          store={store}
        />

        <ReviewSection
          store={store}
          user={user}
        />
      </View>
    </ScrollView>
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
    padding: 20,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 15,
    textAlign: "center",
  },
  content: {
    padding: 20,
    paddingBottom: 20,
    paddingTop: 0,
  },
});