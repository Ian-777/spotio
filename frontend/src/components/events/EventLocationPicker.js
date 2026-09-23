import {
  useRef,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";

import MapView, {
  Marker,
} from "react-native-maps";

import * as Location from "expo-location";

import mapDarkStyle from "../../styles/mapDarkStyle";

import {
  reverseGeocode,
} from "../../services/locationService";

const DEFAULT_LATITUDE = 4.6482837;
const DEFAULT_LONGITUDE = -74.2478944;

export default function EventLocationPicker({
  latitude,
  longitude,
  onLocationChange,
}) {

  const mapRef = useRef(null);

  const currentLatitude =
    latitude ?? DEFAULT_LATITUDE;

  const currentLongitude =
    longitude ?? DEFAULT_LONGITUDE;

  async function updateFromCoordinates(
    newLatitude,
    newLongitude
  ) {

    try {

      const address =
        await reverseGeocode(
          newLatitude,
          newLongitude
        );

      onLocationChange({
        latitude: newLatitude,
        longitude: newLongitude,
        address: address?.shortAddress || null,
      });

    } catch (error) {

      console.log(error);

      onLocationChange({
        latitude: newLatitude,
        longitude: newLongitude,
        address: null,
      });

    }

  }

  async function useCurrentLocation() {

    try {

      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {

        Alert.alert(
          "Permiso requerido",
          "Debes permitir el acceso a la ubicación."
        );

        return;

      }

      const location =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

      const newLatitude =
        location.coords.latitude;

      const newLongitude =
        location.coords.longitude;

      await updateFromCoordinates(
        newLatitude,
        newLongitude
      );

      mapRef.current?.animateToRegion(
        {
          latitude: newLatitude,
          longitude: newLongitude,
          latitudeDelta: 0.003,
          longitudeDelta: 0.003,
        },
        800
      );

    } catch (error) {

      console.log(error);

      Alert.alert(
        "Error",
        "No fue posible obtener la ubicación."
      );

    }

  }

  return (

    <View style={styles.container}>

      <Text style={styles.title}>
        📍 Ubicación del evento
      </Text>

      <Text style={styles.subtitle}>
        Toca el mapa o arrastra el marcador hasta el lugar del evento.
      </Text>

      <View style={styles.mapContainer}>

        <MapView
          ref={mapRef}
          style={styles.map}
          customMapStyle={mapDarkStyle}
          region={{
            latitude: currentLatitude,
            longitude: currentLongitude,
            latitudeDelta: 0.003,
            longitudeDelta: 0.003,
          }}
          onPress={async (e) => {

            const {
              latitude: newLatitude,
              longitude: newLongitude,
            } = e.nativeEvent.coordinate;

            await updateFromCoordinates(
              newLatitude,
              newLongitude
            );

          }}
        >

          <Marker
            coordinate={{
              latitude: currentLatitude,
              longitude: currentLongitude,
            }}
            draggable
            pinColor="#7C3AED"
            onDragEnd={async (e) => {

              const {
                latitude: newLatitude,
                longitude: newLongitude,
              } = e.nativeEvent.coordinate;

              mapRef.current?.animateToRegion(
                {
                  latitude: newLatitude,
                  longitude: newLongitude,
                  latitudeDelta: 0.003,
                  longitudeDelta: 0.003,
                },
                400
              );

              await updateFromCoordinates(
                newLatitude,
                newLongitude
              );

            }}
          />

        </MapView>

      </View>

      <TouchableOpacity
        style={[
          styles.locationButton,
          latitude && styles.locationButtonSuccess,
        ]}
        onPress={useCurrentLocation}
      >

        <Text style={styles.locationButtonText}>

          {latitude
            ? "✅ Ubicación obtenida"
            : "📍 Usar mi ubicación actual"}

        </Text>

      </TouchableOpacity>

    </View>

  );

}

const styles = StyleSheet.create({

  container: {
    backgroundColor: "#181818",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },

  subtitle: {
    color: "#A1A1AA",
    fontSize: 13,
    marginBottom: 15,
    lineHeight: 18,
  },

  mapContainer: {
    width: "100%",
    height: 220,
    borderRadius: 14,
    overflow: "hidden",
  },

  map: {
    flex: 1,
  },

  locationButton: {
    marginTop: 16,
    backgroundColor: "#7C3AED",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },

  locationButtonSuccess: {
    backgroundColor: "#16A34A",
  },

  locationButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

});