import React, {
  useContext,
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";

import {
  Ionicons,
} from "@expo/vector-icons";

import {
  AuthContext,
} from "../context/AuthContext";

import {
  checkIsAdmin,
} from "../services/adminService";


const ACCENT_COLOR =
  "#7C3AED";


export default function ProfileScreen({
  navigation,
}) {

   const {
    user,
    userToken,
    logout,
  } = useContext(
    AuthContext
  );

  const [isAdmin, setIsAdmin] =
    useState(false);

  useEffect(() => {

    let cancelled = false;

    async function verifyAdmin() {

      try {

        const result =
          await checkIsAdmin(userToken);

        if (!cancelled) {
          setIsAdmin(result);
        }

      } catch (error) {

        if (!cancelled) {
          setIsAdmin(false);
        }

      }

    }

    verifyAdmin();

    return () => {
      cancelled = true;
    };

  }, [userToken]);


  const handleLogout =
    async () => {

      await logout();

    };


  return (

    <View
      style={styles.container}
    >

      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
      >

        {/* =========================
            HEADER
        ========================= */}

        <View
          style={styles.header}
        >

          <View
            style={styles.avatar}
          >

            <Ionicons
              name="person"
              size={38}
              color="#FFFFFF"
            />

          </View>


          <Text
            style={styles.name}
          >
            {user?.name ||
              user?.username ||
              "Usuario"}
          </Text>


          {user?.email && (

            <Text
              style={styles.email}
            >
              {user.email}
            </Text>

          )}

        </View>


        {/* =========================
            OPCIONES
        ========================= */}

        <View
          style={styles.section}
        >

          <Text
            style={styles.sectionTitle}
          >
            Mi cuenta
          </Text>


          {/* FAVORITOS */}

          <TouchableOpacity
            style={styles.option}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate(
                "MainTabs",
                {
                  screen: "Favoritos",
                }
              )
            }
          >

            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor:
                    "rgba(124,58,237,0.12)",
                },
              ]}
            >

              <Ionicons
                name="heart-outline"
                size={22}
                color={
                  ACCENT_COLOR
                }
              />

            </View>


            <View
              style={styles.optionContent}
            >

              <Text
                style={styles.optionTitle}
              >
                Mis favoritos
              </Text>

              <Text
                style={styles.optionSubtitle}
              >
                Lugares que guardaste
              </Text>

            </View>


            <Ionicons
              name="chevron-forward"
              size={20}
              color="#666"
            />

          </TouchableOpacity>


          {/* MIS ESTABLECIMIENTOS */}

          <TouchableOpacity
            style={styles.option}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate(
                "MyStores"
              )
            }
          >

            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor:
                    "rgba(124,58,237,0.12)",
                },
              ]}
            >

              <Ionicons
                name="business-outline"
                size={22}
                color={
                  ACCENT_COLOR
                }
              />

            </View>


            <View
              style={styles.optionContent}
            >

              <Text
                style={styles.optionTitle}
              >
                Mis establecimientos
              </Text>

              <Text
                style={styles.optionSubtitle}
              >
                Administra tus lugares en Spotio
              </Text>

            </View>


            <Ionicons
              name="chevron-forward"
              size={20}
              color="#666"
            />

          </TouchableOpacity>





                    {/* MODERACIÓN (SOLO ADMIN) */}

          {isAdmin && (

            <TouchableOpacity
              style={styles.option}
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate(
                  "Moderation"
                )
              }
            >

              <View
                style={[
                  styles.iconBox,
                  {
                    backgroundColor:
                      "rgba(124,58,237,0.12)",
                  },
                ]}
              >

                <Ionicons
                  name="shield-checkmark-outline"
                  size={22}
                  color={
                    ACCENT_COLOR
                  }
                />

              </View>


              <View
                style={styles.optionContent}
              >

                <Text
                  style={styles.optionTitle}
                >
                  Moderar eventos
                </Text>

                <Text
                  style={styles.optionSubtitle}
                >
                  Aprueba o rechaza eventos pendientes
                </Text>

              </View>


              <Ionicons
                name="chevron-forward"
                size={20}
                color="#666"
              />

            </TouchableOpacity>

          )}


          {/* MIS EVENTOS */}

          <TouchableOpacity
            style={styles.option}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate(
                "MyEvents"
              )
            }
          >

            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor:
                    "rgba(124,58,237,0.12)",
                },
              ]}
            >

              <Ionicons
                name="calendar-outline"
                size={22}
                color={
                  ACCENT_COLOR
                }
              />

            </View>


            <View
              style={styles.optionContent}
            >

              <Text
                style={styles.optionTitle}
              >
                Mis eventos
              </Text>

              <Text
                style={styles.optionSubtitle}
              >
                Pendientes de revisión y archivados
              </Text>

            </View>


            <Ionicons
              name="chevron-forward"
              size={20}
              color="#666"
            />

          </TouchableOpacity>


          {/* REGISTRAR ESTABLECIMIENTO */}

          <TouchableOpacity
            style={styles.option}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate(
                "RegisterStore"
              )
            }
          >

            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor:
                    "rgba(124,58,237,0.12)",
                },
              ]}
            >

              <Ionicons
                name="storefront-outline"
                size={22}
                color={
                  ACCENT_COLOR
                }
              />

            </View>


            <View
              style={styles.optionContent}
            >

              <Text
                style={styles.optionTitle}
              >
                Registrar establecimiento
              </Text>

              <Text
                style={styles.optionSubtitle}
              >
                Agrega un lugar a Spotio
              </Text>

            </View>


            <Ionicons
              name="chevron-forward"
              size={20}
              color="#666"
            />

          </TouchableOpacity>

        </View>


        {/* =========================
            SESIÓN
        ========================= */}

        <View
          style={styles.section}
        >

          <Text
            style={styles.sectionTitle}
          >
            Sesión
          </Text>


          <TouchableOpacity
            style={styles.logoutButton}
            activeOpacity={0.8}
            onPress={handleLogout}
          >

            <Ionicons
              name="log-out-outline"
              size={22}
              color="#EF4444"
            />


            <Text
              style={styles.logoutText}
            >
              Cerrar sesión
            </Text>

          </TouchableOpacity>

        </View>

      </ScrollView>

    </View>

  );

}


const styles =
  StyleSheet.create({

    container: {
      flex: 1,
      backgroundColor:
        "#0D0D0D",
    },


    header: {
      alignItems:
        "center",

      paddingTop:
        60,

      paddingBottom:
        30,
    },


    avatar: {
      width: 86,
      height: 86,

      borderRadius: 43,

      backgroundColor:
        ACCENT_COLOR,

      alignItems:
        "center",

      justifyContent:
        "center",

      marginBottom:
        15,
    },


    name: {
      color:
        "#FFFFFF",

      fontSize:
        25,

      fontWeight:
        "700",
    },


    email: {
      color:
        "#777777",

      fontSize:
        14,

      marginTop:
        6,
    },


    section: {
      paddingHorizontal:
        20,

      marginBottom:
        30,
    },


    sectionTitle: {
      color:
        "#FFFFFF",

      fontSize:
        18,

      fontWeight:
        "700",

      marginBottom:
        12,
    },


    option: {
      flexDirection:
        "row",

      alignItems:
        "center",

      backgroundColor:
        "#171717",

      borderRadius:
        16,

      padding:
        14,

      marginBottom:
        10,

      borderWidth:
        1,

      borderColor:
        "rgba(255,255,255,0.06)",
    },


    iconBox: {
      width: 44,
      height: 44,

      borderRadius:
        13,

      alignItems:
        "center",

      justifyContent:
        "center",
    },


    optionContent: {
      flex: 1,

      marginLeft:
        12,
    },


    optionTitle: {
      color:
        "#FFFFFF",

      fontSize:
        15,

      fontWeight:
        "600",
    },


    optionSubtitle: {
      color:
        "#777777",

      fontSize:
        12,

      marginTop:
        4,
    },


    logoutButton: {
      flexDirection:
        "row",

      alignItems:
        "center",

      backgroundColor:
        "#171717",

      borderRadius:
        16,

      padding:
        16,

      borderWidth:
        1,

      borderColor:
        "rgba(239,68,68,0.15)",
    },


    logoutText: {
      color:
        "#EF4444",

      fontSize:
        15,

      fontWeight:
        "600",

      marginLeft:
        12,
    },

  });