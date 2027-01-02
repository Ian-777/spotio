import React, {
  useContext,
} from "react";

import {
  NavigationContainer,
} from "@react-navigation/native";

import {
  createNativeStackNavigator,
} from "@react-navigation/native-stack";

import {
  createBottomTabNavigator,
} from "@react-navigation/bottom-tabs";

import {
  View,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import {
  Ionicons,
} from "@expo/vector-icons";

import {
  AuthContext,
} from "../context/AuthContext";


/* AUTH */
import WelcomeScreen from "../screens/WelcomeScreen";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import ForgotPasswordScreen from "../screens/ForgotPasswordScreen";
import ResetPasswordScreen from "../screens/ResetPasswordScreen";

/* APP */
import HomeScreen from "../screens/HomeScreen";
import SearchScreen from "../screens/SearchScreen";
import CityScreen from "../screens/CityScreen";
import LocalityScreen from "../screens/LocalityScreen";
import NeighborhoodScreen from "../screens/NeighborhoodScreen";
import CategoryScreen from "../screens/CategoryScreen";
import StoreScreen from "../screens/StoreScreen";
import FavoritesScreen from "../screens/FavoritesScreen";
import StoreDetailsScreen from "../screens/StoreDetailsScreen";
import RegisterStoreScreen from "../screens/RegisterStoreScreen";
import ProfileScreen from "../screens/ProfileScreen";
import MyStoresScreen from "../screens/MyStoresScreen";
import StoreAdminScreen from "../screens/StoreAdminScreen";
import CreateEventScreen from "../screens/CreateEventScreen";
import StoreListScreen from "../screens/StoreListScreen";
import AllEventsScreen from "../screens/AllEventsScreen";
import EventDetailsScreen from "../screens/EventDetailsScreen";
import RepublishEventScreen from "../screens/RepublishEventScreen";
import EditEventScreen from "../screens/EditEventScreen";
import MyEventsScreen from "../screens/MyEventsScreen";
import SkodiFeedScreen from "../screens/SkodiFeedScreen";

const Stack =
  createNativeStackNavigator();

const Tab =
  createBottomTabNavigator();


/* =====================================================
   BOTTOM TABS
===================================================== */

function SkodiCenterTabButton({ children, onPress, accessibilityState }) {
  const focused = accessibilityState?.selected;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={tabStyles.centerWrapper}
    >
      <View
        style={[
          tabStyles.centerButton,
          focused && tabStyles.centerButtonFocused,
        ]}
      >
        {children}
      </View>
    </TouchableOpacity>
  );
}

const tabStyles = StyleSheet.create({
  centerWrapper: {
    top: -20,
    justifyContent: "center",
    alignItems: "center",
  },
  centerButton: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#7C3AED",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "#0D0D0D",
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 10,
  },
  centerButtonFocused: {
    backgroundColor: "#8B5CF6",
    transform: [{ scale: 1.05 }],
  },
  centerLogo: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
});

function MainTabs() {

  return (

    <Tab.Navigator

      screenOptions={({
        route,
      }) => ({

        headerShown: false,

        sceneStyle: {
          paddingBottom: 12,
          backgroundColor: "#0D0D0D",
        },

        tabBarStyle: {
          position: "absolute",

          left: 12,
          right: 12,
          bottom: 12,

          height: 64,

          backgroundColor:
            "rgba(13,13,13,0.96)",

          borderTopWidth: 0,

          borderRadius: 22,

          paddingTop: 7,
          paddingBottom: 7,

          elevation: 8,

          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: 0.35,
          shadowRadius: 10,
        },

        tabBarActiveTintColor:
          "#7C3AED",

        tabBarInactiveTintColor:
          "#777777",

        tabBarItemStyle: {
          borderRadius: 16,
        },

        tabBarLabelStyle: {
          fontSize: 11,

          fontWeight: "600",

          marginTop: 2,
        },

        tabBarIcon: ({
          focused,
          color,
          size,
        }) => {

          let iconName;

          if (route.name === "Inicio") {

            iconName =
              focused
                ? "home"
                : "home-outline";

          }

          else if (
            route.name === "Buscar"
          ) {

            iconName =
              focused
                ? "search"
                : "search-outline";

          }

          else if (
            route.name === "Favoritos"
          ) {

            iconName =
              focused
                ? "heart"
                : "heart-outline";

          }

          else if (
            route.name === "Perfil"
          ) {

            iconName =
              focused
                ? "person"
                : "person-outline";

          }

          return (
            <Ionicons
              name={iconName}
              size={size}
              color={color}
            />
          );

        },

      })}

    >

      <Tab.Screen
        name="Inicio"
        component={HomeScreen}
      />

      <Tab.Screen
        name="Buscar"
        component={SearchScreen}
      />

      <Tab.Screen
        name="SkodiFeed"
        component={SkodiFeedScreen}
        options={{
          tabBarLabel: () => null,
          tabBarIcon: () => (
            <Image
              source={require("../../assets/icon.png")}
              style={tabStyles.centerLogo}
              resizeMode="contain"
            />
          ),
          tabBarButton: (props) => <SkodiCenterTabButton {...props} />,
        }}
      />

      <Tab.Screen
        name="Favoritos"
        component={FavoritesScreen}
      />

      <Tab.Screen
        name="Perfil"
        component={ProfileScreen}
      />

    </Tab.Navigator>

  );

}

const linking = {
  prefixes: ["skodi://"],
  config: {
    screens: {
      StoreDetails: "store/:store_id",
      EventDetails: "event/:eventId",
    },
  },
};

/* =====================================================
   APP NAVIGATOR
===================================================== */

export default function AppNavigator() {

  const {
    userToken,
  } = useContext(AuthContext);


  return (

    <NavigationContainer linking={linking}>

      <Stack.Navigator

        screenOptions={{

          headerStyle: {
            backgroundColor:
              "#0D0D0D",
          },

          headerTintColor:
            "#FFFFFF",

          headerTitleStyle: {
            fontWeight:
              "bold",
          },

          contentStyle: {
            backgroundColor:
              "#0D0D0D",
          },

        }}

      >

        {!userToken ? (

          <>

            {/* ===========================
                AUTH
            =========================== */}

            <Stack.Screen
              name="Welcome"
              component={WelcomeScreen}
              options={{
                headerShown: false,
              }}
            />


            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{
                headerShown:
                  false,
              }}
            />


            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{
                headerShown:
                  false,
              }}
            />

            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
              options={{
                headerShown: false,
              }}
            />


            <Stack.Screen
              name="ResetPassword"
              component={ResetPasswordScreen}
              options={{
                headerShown: false,
              }}
            />


            <Stack.Screen
              name="RegisterStore"
              component={
                RegisterStoreScreen
              }
              options={{
                title:
                  "Registrar establecimiento",

                headerShown:
                  false,
              }}
            />

          </>

        ) : (

          <>

            {/* ===========================
                NAVEGACIÓN PRINCIPAL
            =========================== */}

            <Stack.Screen
              name="MainTabs"
              component={MainTabs}
              options={{
                headerShown:
                  false,
              }}
            />


            {/* ===========================
                PANTALLAS SECUNDARIAS
            =========================== */}

            <Stack.Screen
              name="StoreDetails"
              component={
                StoreDetailsScreen
              }
              options={{
                title:
                  "Detalles",
              }}
            />


            <Stack.Screen
              name="Cities"
              component={CityScreen}
              options={{
                title:
                  "Ciudades",
              }}
            />


            <Stack.Screen
              name="Localities"
              component={
                LocalityScreen
              }
              options={{
                title:
                  "Localidades",
              }}
            />


            <Stack.Screen
              name="Neighborhoods"
              component={
                NeighborhoodScreen
              }
              options={{
                title:
                  "Barrios",
              }}
            />


            <Stack.Screen
              name="Categories"
              component={
                CategoryScreen
              }
              options={{
                title:
                  "Categorías",
              }}
            />


            <Stack.Screen
              name="Stores"
              component={StoreScreen}
              options={{
                title:
                  "Establecimientos",
              }}
            />


            <Stack.Screen
              name="RegisterStore"
              component={
                RegisterStoreScreen
              }
              options={{
                title:
                  "Registrar establecimiento",

                headerShown:
                  false,
              }}
            />


            <Stack.Screen
              name="MyStores"
              component={
                MyStoresScreen
              }
              options={{
                title:
                  "Mis establecimientos",
              }}
            />


            <Stack.Screen
              name="StoreAdmin"
              component={
                StoreAdminScreen
              }
              options={{
                title:
                  "Administrar establecimiento",
              }}
            />


            <Stack.Screen
              name="CreateEvent"
              component={
                CreateEventScreen
              }
              options={{
                title:
                  "Crear evento",
              }}
            />


            <Stack.Screen
              name="StoreList"
              component={
                StoreListScreen
              }
              options={{
                title:
                  "Establecimientos",
              }}
            />


            <Stack.Screen
              name="AllEvents"
              component={
                AllEventsScreen
              }
              options={{
                title:
                  "Eventos",
              }}
            />


            <Stack.Screen
              name="EventDetails"
              component={
                EventDetailsScreen
              }
              options={{
                title:
                  "Evento",
              }}
            />

            <Stack.Screen
              name="RepublishEvent"
              component={
                RepublishEventScreen
              }
              options={{
                title:
                  "Republicar evento",
              }}
            />


            <Stack.Screen
              name="EditEvent"
              component={
                EditEventScreen
              }
              options={{
                title:
                  "Editar evento",
              }}
            />


            <Stack.Screen
              name="MyEvents"
              component={
                MyEventsScreen
              }
              options={{
                title:
                  "Mis eventos",
              }}
            />
          </>

        )}

      </Stack.Navigator>

    </NavigationContainer>

  );

}