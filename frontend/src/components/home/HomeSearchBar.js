import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import {
  Ionicons,
} from "@expo/vector-icons";


export default function HomeSearchBar({
  onPress,
}) {
  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.9}
      onPress={onPress}
    >
      <Ionicons
        name="search"
        size={20}
        color="#999"
      />

      <Text style={styles.text}>
        ¿Qué estás buscando?
      </Text>
    </TouchableOpacity>
  );
}


const styles = StyleSheet.create({
  container: {
    position: "absolute",

    top: 45,
    left: 18,
    right: 18,

    height: 52,

    backgroundColor:
      "rgba(13,13,13,0.92)",

    borderRadius: 18,

    paddingHorizontal: 16,

    flexDirection: "row",

    alignItems: "center",

    gap: 10,

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.12)",
  },

  text: {
    color: "#999",
    fontSize: 16,
  },
});