import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import {
  Ionicons,
} from "@expo/vector-icons";


const ACCENT_COLOR =
  "#7C3AED";


const categories = [
  {
    name: "Comer",
    icon: "restaurant-outline",
  },
  {
    name: "Beber",
    icon: "wine-outline",
  },
  {
    name: "Actividades",
    icon: "game-controller-outline",
  },
  {
    name: "Eventos",
    icon: "calendar-outline",
  },
  {
    name: "Servicios",
    icon: "construct-outline",
  },
  {
    name: "Compras",
    icon: "bag-outline",
  },
  {
    name: "Mascotas",
    icon: "paw-outline",
  },
];


export default function ExploreCategoriesSection({
  onCategoryPress,
}) {

  return (

    <View
      style={styles.container}
    >

      {/* =========================
          HEADER
      ========================= */}

      <Text
        style={styles.title}
      >
        Explora por categorías
      </Text>


      <Text
        style={styles.subtitle}
      >
        Encuentra exactamente lo que buscas
      </Text>


      {/* =========================
          GRID
      ========================= */}

      <View
        style={styles.grid}
      >

        {categories.map(
          (category, index) => {

            const isLast =
              index ===
              categories.length - 1;

            const isIncompleteRow =
              categories.length % 3 !== 0;

            return (

              <TouchableOpacity
                key={category.name}

                style={[
                  styles.card,

                  isLast &&
                  isIncompleteRow &&
                  styles.lastCard,
                ]}

                activeOpacity={0.85}

                onPress={() =>
                  onCategoryPress(
                    category.name
                  )
                }
              >

                <View
                  style={
                    styles.iconContainer
                  }
                >

                  <Ionicons
                    name={
                      category.icon
                    }
                    size={26}
                    color={
                      ACCENT_COLOR
                    }
                  />

                </View>


                <Text
                  style={
                    styles.categoryText
                  }
                >
                  {category.name}
                </Text>

              </TouchableOpacity>

            );

          }
        )}

      </View>

    </View>

  );

}


const styles =
  StyleSheet.create({

    container: {
      marginTop: 34,
    },


    title: {
      color: "#FFFFFF",

      fontSize: 22,

      fontWeight: "700",
    },


    subtitle: {
      color: "#777",

      fontSize: 13,

      marginTop: 5,

      marginBottom: 18,
    },


    grid: {
      flexDirection: "row",

      flexWrap: "wrap",

      justifyContent:
        "space-between",

      rowGap: 14,
    },


    card: {
      width: "31%",

      backgroundColor:
        "#171717",

      borderRadius: 18,

      paddingVertical: 16,

      alignItems: "center",

      borderWidth: 1,

      borderColor:
        "rgba(255,255,255,0.06)",
    },


    lastCard: {
      marginLeft: "34.5%",
    },


    iconContainer: {
      width: 46,

      height: 46,

      borderRadius: 23,

      backgroundColor:
        "rgba(124,58,237,0.12)",

      alignItems: "center",

      justifyContent: "center",

      marginBottom: 9,
    },


    categoryText: {
      color: "#FFFFFF",

      fontSize: 12,

      fontWeight: "600",

      textAlign: "center",
    },

  });