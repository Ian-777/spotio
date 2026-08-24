import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

export default function NearbyStores({
  stores = [],
  onStorePress,
}) {
  if (!stores.length) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Cerca de ti
      </Text>

      {stores
        .filter(
          (store) =>
            Number.isFinite(
              Number(store.latitude)
            ) &&
            Number.isFinite(
              Number(store.longitude)
            )
        )
        .slice(0, 5)
        .map((store) => (
          <TouchableOpacity
            key={`nearby-${store.store_id}`}
            style={styles.card}
            activeOpacity={0.85}
            onPress={() =>
              onStorePress(store)
            }
          >
            <View>
              <Text style={styles.name}>
                {store.name}
              </Text>

              {store.category_name && (
                <Text style={styles.category}>
                  {store.category_name}
                </Text>
              )}

              {store.locality_name && (
                <Text style={styles.location}>
                  {store.locality_name}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 10,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "bold",
    marginBottom: 15,
  },

  card: {
    backgroundColor: "#171717",
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
  },

  name: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  category: {
    color: "#7C3AED",
    fontSize: 14,
    marginTop: 5,
  },

  location: {
    color: "#777777",
    fontSize: 13,
    marginTop: 4,
  },
});