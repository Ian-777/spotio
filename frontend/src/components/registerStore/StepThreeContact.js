import {
  useContext,
} from "react";

import {
  ScrollView,
  StyleSheet,
  Text,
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

      <View
        style={
          styles.continueButtonContainer
        }
      >

        <PrimaryButton
          title="Continuar"
          onPress={
            handleContinue
          }
        />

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

    continueButtonContainer: {
      marginTop: 10,
      marginHorizontal: 4,
      marginBottom: 10,
    },

  });