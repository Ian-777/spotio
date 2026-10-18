import React, {
  useEffect,
  useRef,
} from "react";

import {
  View,
  Image,
  Animated,
  StyleSheet,
} from "react-native";

const ACCENT_COLOR = "#7C3AED";

const LOGO = require("../../../assets/spotio-logo-transparent.png");

// Proporciones respecto al tamaño del logo.
const HALO = [
  { factor: 2.0, opacity: 0.04 },
  { factor: 1.63, opacity: 0.06 },
  { factor: 1.32, opacity: 0.08 },
  { factor: 1.05, opacity: 0.10 },
];

const EDGE_GLOW = [
  { scale: 1.32, opacity: 0.05 },
  { scale: 1.24, opacity: 0.07 },
  { scale: 1.17, opacity: 0.10 },
  { scale: 1.11, opacity: 0.14 },
  { scale: 1.06, opacity: 0.20 },
  { scale: 1.03, opacity: 0.28 },
];

export default function GlowLogo({
  size = 190,
  animated = true,
}) {

  const glow = useRef(new Animated.Value(1)).current;

  useEffect(() => {

    if (!animated) {
      return undefined;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 0.65,
          duration: 2400,
          useNativeDriver: true,
        }),
        Animated.timing(glow, {
          toValue: 1,
          duration: 2400,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();

  }, [glow, animated]);

  const box = size * 2;

  return (

    <View
      style={[
        styles.box,
        { width: box, height: box },
      ]}
    >

      <Animated.View
        style={[
          styles.layer,
          { width: box, height: box, opacity: glow },
        ]}
      >

        {HALO.map((circle) => {

          const diameter = size * circle.factor;

          return (

            <View
              key={`halo-${circle.factor}`}
              style={{
                position: "absolute",
                width: diameter,
                height: diameter,
                borderRadius: diameter / 2,
                backgroundColor: ACCENT_COLOR,
                opacity: circle.opacity,
              }}
            />

          );

        })}

        {EDGE_GLOW.map((layer) => (

          <Image
            key={`edge-${layer.scale}`}
            source={LOGO}
            resizeMode="contain"
            tintColor={ACCENT_COLOR}
            style={{
              position: "absolute",
              width: size,
              height: size,
              opacity: layer.opacity,
              transform: [{ scale: layer.scale }],
            }}
          />

        ))}

      </Animated.View>

      <Image
        source={LOGO}
        resizeMode="contain"
        style={{ width: size, height: size }}
      />

    </View>

  );

}

const styles = StyleSheet.create({

  box: {
    alignItems: "center",
    justifyContent: "center",
  },

  layer: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },

});