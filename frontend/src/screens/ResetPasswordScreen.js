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

export default function ResetPasswordScreen({ navigation, route }) {

  const [email, setEmail] = useState(route.params?.email || "");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    const cleanCode = code.trim();

    if (!EMAIL_REGEX.test(cleanEmail)) {
      return Alert.alert(
        "Revisa tus datos",
        "El correo no tiene un formato válido."
      );
    }

    if (!/^\d{6}$/.test(cleanCode)) {
      return Alert.alert(
        "Revisa tus datos",
        "El código debe tener 6 dígitos."
      );
    }

    if (newPassword.length < 8) {
      return Alert.alert(
        "Revisa tus datos",
        "La contraseña debe tener al menos 8 caracteres."
      );
    }

    try {

      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/auth/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: cleanEmail,
            code: cleanCode,
            newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return Alert.alert("Error", data.message);
      }

      Alert.alert("Listo", data.message);

      navigation.navigate("Login");

    } catch (error) {

      console.log(error);

      Alert.alert("Error", "No se pudo conectar al servidor");

    } finally {

      setLoading(false);

    }

  };

  return (

    <AuthLayout
      title="Nueva contraseña"
      subtitle="Escribe el código que te enviamos y elige una contraseña nueva. El código vence en 15 minutos."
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

      <View style={styles.inputWrapper}>

        <Ionicons name="keypad-outline" size={20} color="#8B8B95" />

        <TextInput
          placeholder="Código de 6 dígitos"
          placeholderTextColor="#71717A"
          value={code}
          onChangeText={(text) =>
            setCode(text.replace(/\D/g, "").slice(0, 6))
          }
          keyboardType="number-pad"
          maxLength={6}
          style={styles.input}
        />

      </View>

      <View style={styles.inputWrapper}>

        <Ionicons name="lock-closed-outline" size={20} color="#8B8B95" />

        <TextInput
          placeholder="Nueva contraseña (mínimo 8)"
          placeholderTextColor="#71717A"
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          value={newPassword}
          onChangeText={setNewPassword}
          style={styles.input}
        />

        <TouchableOpacity
          onPress={() => setShowPassword((prev) => !prev)}
        >

          <Ionicons
            name={showPassword ? "eye-off-outline" : "eye-outline"}
            size={20}
            color="#8B8B95"
          />

        </TouchableOpacity>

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
          <Text style={styles.buttonText}>Cambiar contraseña</Text>
        )}

      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate("ForgotPassword")}
      >

        <Text style={styles.link}>
          ¿No te llegó?{" "}
          <Text style={styles.linkStrong}>Pedir otro código</Text>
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