import {
  GoogleSignin,
  statusCodes,
} from "@react-native-google-signin/google-signin";

import API_URL from "../config/api";

GoogleSignin.configure({
  webClientId: "845212452623-31ki80c4ao26m9r8ssvbe6p03bdb8iub.apps.googleusercontent.com",
  offlineAccess: false,
});

export async function signInWithGoogleBackend() {
  try {
    await GoogleSignin.hasPlayServices({
      showPlayServicesUpdateDialog: true,
    });

    const response = await GoogleSignin.signIn();
    const idToken = response?.data?.idToken || response?.idToken;

    if (!idToken) {
      throw new Error("Google no devolvió un token de sesión.");
    }

    const apiResponse = await fetch(`${API_URL}/api/auth/google`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ idToken }),
    });

    const data = await apiResponse.json();

    if (!apiResponse.ok) {
      throw new Error(
        data.message || "Error al iniciar sesión con Google."
      );
    }

    return data;
  } catch (error) {
    if (error?.code === statusCodes.SIGN_IN_CANCELLED) {
      return null;
    }
    throw error;
  }
}