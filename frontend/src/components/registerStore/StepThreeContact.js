import {
  useContext,
} from "react";

import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  RegisterStoreContext,
} from "../../context/RegisterStoreContext";

import InputField from "../common/InputField";
import PrimaryButton from "../common/PrimaryButton";

export default function StepThreeContact() {

  const {
    storeData,
    updateStoreData,
    setStep,
  } = useContext(
    RegisterStoreContext
  );

  function handleContinue() {

    const phone = (storeData.phone || "").trim();
    const whatsapp = (storeData.whatsapp || "").trim();
    const email = (storeData.email || "").trim();
    const website = (storeData.website || "").trim();
    const instagram = (storeData.instagram || "").trim();

    if (!phone && !whatsapp && !email && !website && !instagram) {

      Alert.alert(
        "Contacto",
        "Agrega al menos un medio de contacto."
      );

      return;

    }

    if (instagram && /\s/.test(instagram)) {

      Alert.alert(
        "Instagram no válido",
        "Escribe tu usuario (ej: @tunegocio) o el enlace sin espacios."
      );

      return;

    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {

      Alert.alert(
        "Correo no válido",
        "Revisa que el correo tenga un formato como contacto@negocio.com."
      );

      return;

    }

    if (
      website &&
      (/\s/.test(website) || !website.includes("."))
    ) {

      Alert.alert(
        "Sitio web no válido",
        "Revisa que el sitio web tenga un formato como www.negocio.com."
      );

      return;

    }

    setStep(4);

  }

  return (

    <ScrollView
      style={styles.container}
      contentContainerStyle={
        styles.contentContainer
      }
      showsVerticalScrollIndicator={false}
    >

      <Text style={styles.sectionTitle}>
        ¿Cómo pueden contactarte?
      </Text>

      <Text style={styles.sectionSubtitle}>
        Agrega los medios de contacto de tu establecimiento.
      </Text>

      <InputField
        label="Teléfono"
        placeholder="Ej: 601 123 4567"
        keyboardType="phone-pad"
        value={storeData.phone}
        onChangeText={(text) =>
          updateStoreData({
            phone: text,
          })
        }
      />

      <InputField
        label="WhatsApp"
        placeholder="Ej: 300 123 4567"
        keyboardType="phone-pad"
        value={storeData.whatsapp}
        onChangeText={(text) =>
          updateStoreData({
            whatsapp: text,
          })
        }
      />

      <InputField
        label="Correo electrónico"
        placeholder="Ej: contacto@negocio.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        value={storeData.email}
        onChangeText={(text) =>
          updateStoreData({
            email: text,
          })
        }
      />

      <InputField
        label="Sitio web"
        placeholder="Ej: www.negocio.com"
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        value={storeData.website}
        onChangeText={(text) =>
          updateStoreData({
            website: text,
          })
        }
      />

      <InputField
        label="Instagram (opcional)"
        placeholder="Ej: @tunegocio o instagram.com/tunegocio"
        autoCapitalize="none"
        autoCorrect={false}
        value={storeData.instagram}
        onChangeText={(text) =>
          updateStoreData({
            instagram: text,
          })
        }
      />

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setStep(2)}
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
      marginBottom: 25,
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