import React, { useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Animated,
} from "react-native";
import {
  Marker,
} from "react-native-maps";
import {
  Ionicons,
} from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import {
  getCategoryIcon,
} from "../../constants/categoryIcons";

export default function HomeMapMarker({
  store,
  onPress,
}) {
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const latitude = Number(store.latitude);
  const longitude = Number(store.longitude);

  // =========================
  // VALIDAR COORDENADAS
  // =========================
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    (latitude === 0 && longitude === 0)
  ) {
    return null;
  }

  // Pin dorado exclusivo para el plan más alto (plan_id === 3) o destacado vigente
  const isGoldPlan =
    Number(store.plan_id) === 3 || store.is_featured === true;

  useEffect(() => {
    if (!isGoldPlan) return;

    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(2200),
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 950,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [isGoldPlan, shimmerAnim]);

  const shimmerTranslateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-44, 44],
  });

  return (
    <Marker
      coordinate={{
        latitude,
        longitude,
      }}
      zIndex={isGoldPlan ? 10 : 1}
      tracksViewChanges={true}
      onPress={() => onPress(store)}
    >
      <View style={styles.marker}>
        {isGoldPlan ? (
          <LinearGradient
            colors={[
              "#FFF6CC",
              "#F7D060",
              "#C68B17",
              "#FFE885",
              "#9A650A",
            ]}
            locations={[0, 0.25, 0.55, 0.8, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.goldOuterRim}
          >
            <View style={styles.goldInnerCore}>
              <Ionicons
                name={getCategoryIcon(store.category_name)}
                size={20}
                color="#FDE68A"
              />

              {/* Destello diagonal tipo moneda de oro */}
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.shimmerContainer,
                  {
                    transform: [
                      { translateX: shimmerTranslateX },
                      { rotate: "25deg" },
                    ],
                  },
                ]}
              >
                <LinearGradient
                  colors={[
                    "rgba(255,255,255,0)",
                    "rgba(255,248,214,0.65)",
                    "rgba(255,255,255,0)",
                  ]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.shimmerBeam}
                />
              </Animated.View>
            </View>

            {/* Punto de brillo especular en el bisel */}
            <View style={styles.specularSpark} />
          </LinearGradient>
        ) : (
          <View style={styles.markerBadge}>
            <Ionicons
              name={getCategoryIcon(store.category_name)}
              size={20}
              color="#FFFFFF"
            />
          </View>
        )}

        <View
          style={[
            styles.markerTail,
            isGoldPlan && styles.goldMarkerTail,
          ]}
        />
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  marker: {
    alignItems: "center",
    justifyContent: "center",
  },
  markerBadge: {
    width: 32,
    height: 32,
    borderRadius: 18,
    backgroundColor: "#7C3AED",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  goldOuterRim: {
    width: 32,
    height: 32,
    borderRadius: 19,
    padding: 3.5,
    alignItems: "center",
    justifyContent: "center",
    elevation: 12,
    shadowColor: "#FBBF24",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.7,
    shadowRadius: 7,
  },
  goldInnerCore: {
    width: "100%",
    height: "100%",
    borderRadius: 16,
    backgroundColor: "#121216",
    borderWidth: 1,
    borderColor: "rgba(255, 232, 133, 0.45)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  shimmerContainer: {
    position: "absolute",
    top: -12,
    bottom: -12,
    width: 14,
  },
  shimmerBeam: {
    flex: 1,
  },
  specularSpark: {
    position: "absolute",
    top: 3,
    left: 7,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#FFFBEB",
  },
  markerTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: "#7C3AED",
    marginTop: -2,
  },
  goldMarkerTail: {
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 9,
    borderTopColor: "#B47B12",
  },
});