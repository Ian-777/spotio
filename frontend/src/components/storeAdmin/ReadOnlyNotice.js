import React from "react";

import {
  Text,
  StyleSheet,
} from "react-native";

export default function ReadOnlyNotice({
  text = "Solo el propietario puede editar esta sección.",
}) {

  return (
    <Text style={styles.text}>
      {text}
    </Text>
  );

}

const styles = StyleSheet.create({

  text: {
    color: "#71717A",
    fontSize: 12,
    marginTop: 16,
    marginBottom: 8,
    textAlign: "center",
  },

});