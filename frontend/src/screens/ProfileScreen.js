import React from "react";

import {
  View,
  Text,
  StyleSheet,
} from "react-native";

export default function ProfileScreen() {
  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        Mi perfil
      </Text>

      <Text style={styles.subtitle}>
        Próximamente
      </Text>

    </View>
  );
}


const styles =
  StyleSheet.create({

    container: {
      flex: 1,

      backgroundColor:
        "#0D0D0D",

      alignItems:
        "center",

      justifyContent:
        "center",
    },


    title: {
      color:
        "#FFFFFF",

      fontSize:
        28,

      fontWeight:
        "700",
    },


    subtitle: {
      color:
        "#777777",

      fontSize:
        15,

      marginTop:
        8,
    },

  });