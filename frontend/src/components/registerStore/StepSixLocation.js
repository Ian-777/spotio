import {
  useContext,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";

import {
  RegisterStoreContext,
} from "../../context/RegisterStoreContext";

import LocationPicker from "./LocationPicker";

import PrimaryButton from "../common/PrimaryButton";

export default function StepSixLocation() {

  const {
    storeData,
    setStep,
  } = useContext(
    RegisterStoreContext
  );

  function handleContinue() {

    if (
      storeData.latitude === null ||
      storeData.longitude === null
    ) {

      Alert.alert(
        "Ubicación",
        "Selecciona la ubicación del establecimiento antes de continuar."
      );

      return;

    }

    setStep(7);

  }

  return (

    <ScrollView
      style={styles.container}
      contentContainerStyle={
        styles.contentContainer
      }
      showsVerticalScrollIndicator={false}
    >

      <Text
        style={styles.sectionTitle}
      >
        ¿Dónde está tu establecimiento?
      </Text>

      <Text
        style={styles.sectionSubtitle}
      >
        Ubica el establecimiento exactamente en el mapa. Puedes usar tu ubicación actual o mover el marcador manualmente.
      </Text>

      <LocationPicker />

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setStep(5)}
        >
          <Text style={styles.backButtonText}>Atrás</Text>
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <PrimaryButton
            title="Continuar"
            onPress={handleContinue}
          />
        </View>
      </View>

    </ScrollView>

  );

}

const styles =
  StyleSheet.create({

    container: {
      flex: 1,
      backgroundColor: "#0D0D0D",
    },

    contentContainer: {
      padding: 20,
      paddingBottom: 70,
    },

    sectionTitle: {
      color: "#FFFFFF",
      fontSize: 24,
      fontWeight: "700",
      marginBottom: 8,
    },

    sectionSubtitle: {
      color: "#A1A1AA",
      fontSize: 14,
      lineHeight: 20,
      marginBottom: 20,
    },

    actionsRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginTop: 10,
      marginHorizontal: 4,
      marginBottom: 10,
    },
    backButton: {
      height: 52,
      paddingHorizontal: 20,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: "#3F3F46",
      backgroundColor: "#181818",
      justifyContent: "center",
      alignItems: "center",
    },
    backButtonText: {
      color: "#FFFFFF",
      fontSize: 15,
      fontWeight: "600",
    },

  });