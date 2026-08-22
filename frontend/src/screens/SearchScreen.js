import React, {
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

const API_URL =
  "http://192.168.1.12:3000";


export default function SearchScreen({
  navigation,
  route,
}) {

  const initialQuery =
    route?.params?.query || "";

  const [query, setQuery] =
    useState(initialQuery);

  const [stores, setStores] =
    useState([]);

  const [loading, setLoading] =
    useState(false);


  useEffect(() => {

    if (!query.trim()) {

      setStores([]);

      return;

    }


    const timeout =
      setTimeout(() => {

        searchStores();

      }, 400);


    return () => {
      clearTimeout(timeout);
    };

  }, [query]);


  const searchStores = async () => {

    try {

      setLoading(true);


      const url =
        `${API_URL}/stores/search?q=${encodeURIComponent(
          query.trim()
        )}`;


      console.log(
        "🔎 GLOBAL SEARCH:",
        url
      );


      const response =
        await fetch(url);


      const data =
        await response.json();


      if (!response.ok) {

        throw new Error(
          data.message ||
          "Error buscando establecimientos"
        );

      }


      setStores(data);

    } catch (error) {

      console.error(
        "❌ ERROR SEARCH:",
        error
      );

      setStores([]);

    } finally {

      setLoading(false);

    }

  };


  const renderStore = ({
    item,
  }) => {

    return (

      <TouchableOpacity
        style={styles.card}
        onPress={() =>
          navigation.navigate(
            "StoreDetails",
            {
              store_id:
                item.store_id,
            }
          )
        }
      >

        <Text style={styles.name}>
          {item.name}
        </Text>


        {item.category_name && (

          <Text style={styles.category}>
            {item.category_name}
          </Text>

        )}


        {item.address && (

          <Text style={styles.address}>
            {item.address}
          </Text>

        )}


        {item.locality_name && (

          <Text style={styles.location}>
            {item.locality_name}
            {item.neighborhood_name
              ? ` · ${item.neighborhood_name}`
              : ""}
          </Text>

        )}

      </TouchableOpacity>

    );

  };


  return (

    <View style={styles.container}>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Buscar lugares, barrios, categorías..."
        placeholderTextColor="#777"
        autoFocus
        style={styles.input}
      />


      {loading && (

        <ActivityIndicator
          size="small"
          color="#FFFFFF"
          style={styles.loader}
        />

      )}


      {!loading &&
        query.trim() !== "" &&
        stores.length === 0 && (

          <Text style={styles.empty}>
            No encontramos establecimientos.
          </Text>

        )}


      <FlatList
        data={stores}
        keyExtractor={(item) =>
          String(item.store_id)
        }
        renderItem={renderStore}
        keyboardShouldPersistTaps="handled"
      />

    </View>

  );

}


const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#0D0D0D",
    padding: 16,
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


  loader: {
    marginTop: 20,
  },


  empty: {
    color: "#777",
    textAlign: "center",
    marginTop: 40,
    fontSize: 15,
  },


  card: {
    backgroundColor: "#171717",
    borderRadius: 14,
    padding: 16,
    marginTop: 12,
  },


  name: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },


  category: {
    color: "#AAAAAA",
    marginTop: 6,
  },


  address: {
    color: "#888888",
    marginTop: 5,
  },


  location: {
    color: "#666666",
    marginTop: 5,
  },

});