import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { LinearGradient } from "expo-linear-gradient";

import { Ionicons } from "@expo/vector-icons";

import GlowLogo from "./GlowLogo";

export default function AuthLayout({
  title,
  subtitle,
  onBack,
  children,
}) {

  return (

    <LinearGradient
      colors={["#0D0D0D", "#0F0A1A", "#0D0D0D"]}
      locations={[0, 0.5, 1]}
      style={styles.container}
    >

      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

      <SafeAreaView style={styles.safeArea}>

        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.8}
          onPress={onBack}
        >

          <Ionicons name="chevron-back" size={22} color="#FFFFFF" />

        </TouchableOpacity>

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >

          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >

            <View style={styles.logoContainer}>
              <GlowLogo size={90} />
            </View>

            <Text style={styles.title}>{title}</Text>

            {subtitle ? (
              <Text style={styles.subtitle}>{subtitle}</Text>
            ) : null}

            {children}

          </ScrollView>

        </KeyboardAvoidingView>

      </SafeAreaView>

    </LinearGradient>

  );

}

const styles = StyleSheet.create({

  container: { flex: 1 },

  flex: { flex: 1 },

  safeArea: { flex: 1 },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginLeft: 20,
    marginTop: 8,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },

  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 28,
    paddingBottom: 30,
  },

  logoContainer: {
    alignItems: "center",
    marginVertical: -30,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 24,
  },

  subtitle: {
    color: "#A1A1AA",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 28,
  },

});