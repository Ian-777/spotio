import { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { LinearGradient } from "expo-linear-gradient";

import { Ionicons } from "@expo/vector-icons";

import GlowLogo from "../components/common/GlowLogo";

import API_URL from "../config/api";

import { validateRegisterForm } from "../utils/authValidation";

const ACCENT_COLOR = "#7C3AED";

export default function RegisterScreen({
  navigation,
}) {
  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate("Welcome");
    }
  };

    const handleRegister =
    async () => {
      const validationError =
        validateRegisterForm({
          name,
          email,
          password,
        });

      if (validationError) {
        return Alert.alert(
          "Revisa tus datos",
          validationError
        );
      }

      try {
        setLoading(true);

        const response =
          await fetch(
            `${API_URL}/api/auth/register`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                name,
                email,
                password,
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          return Alert.alert(
            "Error",
            data.message
          );
        }

        Alert.alert(
          "Correcto",
          "Usuario registrado correctamente"
        );

        navigation.navigate(
          "Login"
        );
      } catch (error) {
        console.log(error);

        Alert.alert(
          "Error",
          "No se pudo conectar al servidor"
        );
      } finally {
        setLoading(false);
      }
    };

  return (
    <LinearGradient
      colors={["#0D0D0D", "#0F0A1A", "#0D0D0D"]}
      locations={[0, 0.5, 1]}
      style={styles.container}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0D0D0D"
      />

      <SafeAreaView style={styles.safeArea}>
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.8}
          onPress={handleBack}
        >
          <Ionicons
            name="chevron-back"
            size={22}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : undefined
          }
        >
          <ScrollView
            contentContainerStyle={
              styles.content
            }
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.logoContainer}>
              <GlowLogo size={90} />
            </View>

            <Text style={styles.title}>
              Crear cuenta
            </Text>

            <Text style={styles.subtitle}>
              Únete y descubre lo que pasa cerca de ti.
            </Text>

            <View style={styles.inputWrapper}>
              <Ionicons
                name="person-outline"
                size={20}
                color="#8B8B95"
              />

              <TextInput
                placeholder="Nombre"
                placeholderTextColor="#71717A"
                value={name}
                onChangeText={setName}
                style={styles.input}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons
                name="mail-outline"
                size={20}
                color="#8B8B95"
              />

              <TextInput
                placeholder="Correo"
                placeholderTextColor="#71717A"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                style={styles.input}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color="#8B8B95"
              />

              <TextInput
                placeholder="Contraseña (mínimo 8 caracteres)"
                placeholderTextColor="#71717A"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
                style={styles.input}
              />

              <TouchableOpacity
                onPress={() =>
                  setShowPassword(
                    (prev) => !prev
                  )
                }
              >
                <Ionicons
                  name={
                    showPassword
                      ? "eye-off-outline"
                      : "eye-outline"
                  }
                  size={20}
                  color="#8B8B95"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.button,
                loading &&
                  styles.buttonDisabled,
              ]}
              activeOpacity={0.85}
              disabled={loading}
              onPress={handleRegister}
            >
              {loading ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              ) : (
                <Text style={styles.buttonText}>
                  Registrarse
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                navigation.navigate(
                  "Login"
                )
              }
            >
              <Text style={styles.link}>
                ¿Ya tienes cuenta?{" "}
                <Text style={styles.linkStrong}>
                  Inicia sesión
                </Text>
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
    },

    flex: {
      flex: 1,
    },

    safeArea: {
      flex: 1,
    },

    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      marginLeft: 20,
      marginTop: 8,
      backgroundColor:
        "rgba(255,255,255,0.06)",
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
      textAlign: "center",
      marginTop: 6,
      marginBottom: 28,
    },

    inputWrapper: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor:
        "rgba(255,255,255,0.05)",
      borderWidth: 1,
      borderColor:
        "rgba(124,58,237,0.35)",
      borderRadius: 16,
      paddingHorizontal: 16,
      marginBottom: 14,
    },

    input: {
      flex: 1,
      color: "#FFFFFF",
      fontSize: 15,
      paddingVertical: 15,
    },

    button: {
      height: 52,
      borderRadius: 26,
      borderWidth: 1,
      borderColor: ACCENT_COLOR,
      backgroundColor:
        "rgba(124,58,237,0.45)",
      alignItems: "center",
      justifyContent: "center",
      marginTop: 10,
    },

    buttonDisabled: {
      opacity: 0.6,
    },

    buttonText: {
      color: "#FFFFFF",
      fontWeight: "700",
      fontSize: 16,
    },

    link: {
      color: "#A1A1AA",
      textAlign: "center",
      marginTop: 24,
      fontSize: 14,
    },

    linkStrong: {
      color: ACCENT_COLOR,
      fontWeight: "700",
    },
  });