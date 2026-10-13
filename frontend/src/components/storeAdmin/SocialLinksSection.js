import {
  useState,
  useEffect,
} from "react";

import {
  View,
  StyleSheet,
  Alert,
} from "react-native";

import InputField from "../common/InputField";
import PrimaryButton from "../common/PrimaryButton";
import ReadOnlyNotice from "./ReadOnlyNotice";

import {
  updateStoreSocialLinks,
} from "../../services/storesService";

const PLATFORMS = [
  { key: "instagram", label: "Instagram" },
  { key: "facebook", label: "Facebook" },
  { key: "tiktok", label: "TikTok" },
  { key: "x", label: "X (Twitter)" },
];

function buildLinksFromStore(storeSocialLinks) {

  const map = {};

  (storeSocialLinks || []).forEach((link) => {
    map[link.platform] = link.url;
  });

  return PLATFORMS.reduce((acc, platform) => {
    acc[platform.key] = map[platform.key] || "";
    return acc;
  }, {});

}

export default function SocialLinksSection({
  storeId,
  userToken,
  initialSocialLinks,
  isOwner,
}) {

  const [links, setLinks] = useState(
    buildLinksFromStore(initialSocialLinks)
  );

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLinks(
      buildLinksFromStore(initialSocialLinks)
    );
  }, [initialSocialLinks]);

  function updateLink(key, value) {

    setLinks((prev) => ({
      ...prev,
      [key]: value,
    }));

  }

  async function handleSave() {

    try {

      setSaving(true);

      const payload = PLATFORMS
        .filter((platform) => links[platform.key]?.trim())
        .map((platform) => ({
          platform: platform.key,
          url: links[platform.key].trim(),
        }));

      await updateStoreSocialLinks(
        userToken,
        storeId,
        payload
      );

      Alert.alert(
        "Listo",
        "Las redes sociales fueron actualizadas correctamente."
      );

    } catch (error) {

      console.log("ERROR SAVE SOCIAL LINKS:", error);

      Alert.alert(
        "Error",
        error.message ||
        "No fue posible guardar las redes sociales."
      );

    } finally {

      setSaving(false);

    }

  }

  return (

    <View
      style={styles.wrapper}
      pointerEvents={isOwner ? "auto" : "none"}
    >

      {PLATFORMS.map((platform) => (

        <InputField
          key={platform.key}
          label={platform.label}
          placeholder={`https://...`}
          autoCapitalize="none"
          value={links[platform.key]}
          onChangeText={(text) =>
            updateLink(platform.key, text)
          }
        />

      ))}

      {isOwner ? (

        <View style={styles.saveButtonContainer}>

          <PrimaryButton
            title={saving ? "Guardando..." : "Guardar redes"}
            onPress={handleSave}
            disabled={saving}
          />

        </View>

      ) : (

        <ReadOnlyNotice />

      )}

    </View>

  );

}

const styles = StyleSheet.create({

  wrapper: {
    paddingBottom: 40,
  },

  saveButtonContainer: {
    marginTop: 10,
    marginHorizontal: 4,
  },

});