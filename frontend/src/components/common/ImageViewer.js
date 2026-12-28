import React from "react";
import {
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

import ImageViewing from "react-native-image-viewing";
import { Ionicons } from "@expo/vector-icons";

export default function PhotoViewer({
  visible,
  images,
  imageIndex,
  onRequestClose,
}) {
  return (
    <ImageViewing
      images={images}
      imageIndex={imageIndex}
      visible={visible}
      onRequestClose={onRequestClose}
      presentationStyle="fullScreen"
      animationType="fade"
      HeaderComponent={() => (
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.closeButton}
            activeOpacity={0.8}
            onPress={onRequestClose}
          >
            <Ionicons name="close" size={26} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  header: {
    width: "100%",
    paddingTop: 56, // Ajusta este número (ej: 50, 60, 64) si la quieres más abajo o más arriba
    paddingRight: 20,
    alignItems: "flex-end",
  },
  closeButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
});