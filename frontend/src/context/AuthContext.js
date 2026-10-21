import {
  createContext,
  useState,
  useEffect,
} from "react";

import { AppState } from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

import API_URL from "../config/api";

export const AuthContext = createContext();

// Devuelve false solo si el servidor dice que el token ya no vale (401).
// Si no hay red o el servidor tarda, se conserva la sesión.
const isTokenStillValid = async (token) => {
  const controller = new AbortController();

  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(
      `${API_URL}/api/auth/me`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        signal: controller.signal,
      }
    );

    return response.status !== 401;
  } catch (error) {
    return true;
  } finally {
    clearTimeout(timeout);
  }
};

export const AuthProvider = ({ children }) => {
  const [userToken, setUserToken] = useState(null);

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkLogin();
  }, []);

  // Al volver a la app desde segundo plano, se verifica la sesión.
  useEffect(() => {
    if (!userToken) {
      return undefined;
    }

    const subscription = AppState.addEventListener(
      "change",
      async (state) => {
        if (state !== "active") {
          return;
        }

        const valid = await isTokenStillValid(userToken);

        if (!valid) {
          await logout();
        }
      }
    );

    return () => subscription.remove();
  }, [userToken]);

  const checkLogin = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      const userData = await AsyncStorage.getItem("user");

      if (token) {
        const valid = await isTokenStillValid(token);

        if (!valid) {
          await AsyncStorage.removeItem("token");
          await AsyncStorage.removeItem("user");

          setLoading(false);

          return;
        }

        setUserToken(token);
      }

      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.log(error);
    }

    setLoading(false);
  };

  const login = async (token, userData) => {
    try {
      await AsyncStorage.setItem("token", token);

      await AsyncStorage.setItem(
        "user",
        JSON.stringify(userData)
      );

      setUserToken(token);

      setUser(userData);
    } catch (error) {
      console.log(error);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem("token");

      await AsyncStorage.removeItem("user");

      setUserToken(null);

      setUser(null);
    } catch (error) {
      console.log(error);
    }
  };

  if (loading) {
    return null;
  }

  return (
    <AuthContext.Provider
      value={{
        userToken,
        user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};