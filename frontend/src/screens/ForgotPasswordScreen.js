import { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import AuthLayout from "../components/common/AuthLayout";

import API_URL from "../config/api";

const ACCENT_COLOR = "#7C3AED";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordScreen({ navigation }) {

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate("Login");
    }
  };

  const handleSubmit = async () => {

    const cleanEmail = email.trim();

    if (!EMAIL_REGEX.test(cleanEmail)) {
      return Alert.alert(
        "Revisa tus datos",
        "El correo no tiene un formato válido."
      );
    }

    try {

      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return Alert.alert("Error", data.message);
      }

      navigation.navigate("ResetPassword", {
        email: cleanEmail,
      });

    } catch (error) {

      console.log(error);

      Alert.alert("Error", "No se pudo conectar al servidor");

    } finally {

      setLoading(false);

    }

  };

  return (

    <AuthLayout
      title="Recuperar contraseña"
      subtitle="Escribe tu correo y te enviaremos un código de 6 dígitos."
      onBack={handleBack}
    >

      <View style={styles.inputWrapper}>

        <Ionicons name="mail-outline" size={20} color="#8B8B95" />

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

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        activeOpacity={0.85}
        disabled={loading}
        onPress={handleSubmit}
      >

        {loading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Enviar código</Text>
        )}

      </TouchableOpacity>

      <TouchableOpacity
        onPress={() =>
          navigation.navigate("ResetPassword", {
            email: email.trim(),
          })
        }
      >

        <Text style={styles.link}>
          ¿Ya tienes un código?{" "}
          <Text style={styles.linkStrong}>Ingrésalo</Text>
        </Text>

      </TouchableOpacity>

    </AuthLayout>

  );

}

const styles = StyleSheet.create({

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(124,58,237,0.35)",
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
    backgroundColor: "rgba(124,58,237,0.45)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },

  buttonDisabled: { opacity: 0.6 },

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