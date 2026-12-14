import { useState, useContext } from "react";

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

import { AuthContext } from "../context/AuthContext";

import GlowLogo from "../components/common/GlowLogo";

import API_URL from "../config/api";

import { validateLoginForm } from "../utils/authValidation";

import { signInWithGoogleBackend } from "../services/googleAuth";

const ACCENT_COLOR = "#7C3AED";

export default function LoginScreen({
  navigation,
}) {
  const [email, setEmail] =
    useState("");

  const [
    password,
    setPassword,
  ] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

const [loading, setLoading] =
    useState(false);

  const [googleLoading, setGoogleLoading] =
    useState(false);

  const { login } =
    useContext(AuthContext);

  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);
      const result = await signInWithGoogleBackend();
      if (result) {
        await login(result.token, result.user);
      }
    } catch (error) {
      Alert.alert(
        "Error con Google",
        error.message || "No se pudo iniciar sesión con Google."
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate("Welcome");
    }
  };

  const handleLogin =
    async () => {
      const validationError =
        validateLoginForm({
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
            `${API_URL}/api/auth/login`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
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

        await login(
          data.token,
          data.user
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
              Iniciar sesión
            </Text>

            <Text style={styles.subtitle}>
              Qué bueno verte de nuevo.
            </Text>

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
                placeholder="Contraseña"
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
                (loading || googleLoading) &&
                styles.buttonDisabled,
              ]}
              activeOpacity={0.85}
              disabled={loading || googleLoading}
              onPress={handleLogin}
            >
              {loading ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              ) : (
                <Text
                  style={styles.buttonText}
                >
                  Entrar
                </Text>
              )}
            </TouchableOpacity>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>o</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={[
                styles.googleButton,
                (loading || googleLoading) &&
                styles.buttonDisabled,
              ]}
              activeOpacity={0.85}
              disabled={loading || googleLoading}
              onPress={handleGoogleLogin}
            >
              {googleLoading ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              ) : (
                <>
                  <Ionicons
                    name="logo-google"
                    size={19}
                    color="#FFFFFF"
                  />
                  <Text style={styles.googleButtonText}>
                    Continuar con Google
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                navigation.navigate(
                  "ForgotPassword"
                )
              }
            >
              <Text style={styles.link}>
                ¿Olvidaste tu contraseña?
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                navigation.navigate(
                  "Register"
                )
              }
            >
              <Text style={styles.link}>
                ¿No tienes cuenta?{" "}
                <Text style={styles.linkStrong}>
                  Crear cuenta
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

    dividerRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 18,
      marginBottom: 14,
      gap: 10,
    },

    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: "rgba(255,255,255,0.1)",
    },

    dividerText: {
      color: "#71717A",
      fontSize: 13,
      fontWeight: "600",
    },

    googleButton: {
      height: 52,
      borderRadius: 26,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      backgroundColor: "rgba(255,255,255,0.07)",
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.16)",
    },

    googleButtonText: {
      color: "#FFFFFF",
      fontWeight: "700",
      fontSize: 15,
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