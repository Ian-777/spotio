import Constants from "expo-constants";

const API_PORT = 3000;

function resolveApiUrl() {

  // 1. URL explícita (producción, o forzar una en desarrollo).
  const envUrl = process.env.EXPO_PUBLIC_API_URL;

  if (envUrl) {

    const url = envUrl.trim().replace(/\/+$/, "");

    if (!__DEV__ && !url.startsWith("https://")) {
      console.warn(
        "⚠️ EXPO_PUBLIC_API_URL no usa https://. " +
        "Android bloquea HTTP en las apps publicadas."
      );
    }

    return url;

  }

  // 2. Desarrollo: la IP del PC que está corriendo Expo.
  if (__DEV__) {

    const host = Constants.expoConfig?.hostUri?.split(":")[0];

    if (host) {
      return `http://${host}:${API_PORT}`;
    }

  }

  throw new Error(
    "Falta EXPO_PUBLIC_API_URL. Defínela en .env.production " +
    "(o en eas.json) antes de compilar."
  );

}

const API_URL = resolveApiUrl();

if (__DEV__) {
  console.log("🌐 API_URL:", API_URL);
}

export default API_URL;