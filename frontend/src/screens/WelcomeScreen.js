import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { LinearGradient } from "expo-linear-gradient";

import GlowLogo from "../components/common/GlowLogo";

const ACCENT_COLOR = "#7C3AED";

export default function WelcomeScreen({ navigation }) {

  return (

    <LinearGradient
      colors={["#0D0D0D", "#0F0A1A", "#0D0D0D"]}
      locations={[0, 0.5, 1]}
      style={styles.container}
    >

      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

      <SafeAreaView style={styles.safeArea}>

        <View style={styles.logoContainer}>

          <GlowLogo size={190} />

          <Text style={styles.brand}>spotio</Text>

        </View>

        <View style={styles.textContainer}>

          <Text style={styles.title}>
            Te damos la bienvenida
          </Text>

          <Text style={styles.subtitle}>
            Descubre lugares, eventos y planes cerca de ti.
          </Text>

        </View>

        <View style={styles.buttons}>

          <TouchableOpacity
            style={styles.button}
            activeOpacity={0.85}
            onPress={() => navigation.navigate("Login")}
          >

            <Text style={styles.buttonText}>
              Iniciar sesión
            </Text>

          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonPrimary]}
            activeOpacity={0.85}
            onPress={() => navigation.navigate("Register")}
          >

            <Text style={styles.buttonText}>
              Crear cuenta
            </Text>

          </TouchableOpacity>

        </View>

      </SafeAreaView>

    </LinearGradient>

  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1,
  },

  safeArea: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 28,
    paddingVertical: 24,
  },

  logoContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  brand: {
    color: "#FFFFFF",
    fontSize: 44,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: -40,
  },

  textContainer: {
    alignItems: "center",
    marginBottom: 32,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },

  subtitle: {
    color: "#A1A1AA",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 8,
    maxWidth: 280,
  },

  buttons: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },

  button: {
    flex: 1,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: ACCENT_COLOR,
    backgroundColor: "rgba(124,58,237,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },

  buttonPrimary: {
    backgroundColor: "rgba(124,58,237,0.28)",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

});