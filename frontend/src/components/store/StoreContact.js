import React from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
} from "react-native";

import {
  Ionicons,
  FontAwesome,
} from "@expo/vector-icons";

import API_URL from "../../config/api";

function getSocialIcon(platform) {
  const key = String(platform || "").toLowerCase();
  if (key.includes("tiktok")) return { name: "logo-tiktok", color: "#FFFFFF" };
  if (key.includes("facebook")) return { name: "logo-facebook", color: "#1877F2" };
  if (key.includes("youtube")) return { name: "logo-youtube", color: "#FF0000" };
  if (key.includes("x") || key.includes("twitter")) return { name: "logo-twitter", color: "#FFFFFF" };
  return { name: "globe-outline", color: "#A78BFA" };
}

function normalizeInstagramUrl(raw) {
  if (!raw) return null;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  if (trimmed.includes("instagram.com")) return `https://${trimmed}`;
  const handle = trimmed.replace(/^@+/, "");
  return handle ? `https://instagram.com/${handle}` : null;
}

export default function StoreContact({
  store,
}) {
  const contact = store?.contact || {
    phone: store?.phone,
    whatsapp: store?.whatsapp,
    whatsapp_url: store?.whatsapp_link,
    email: store?.email,
    website: store?.website,
  };

  const allSocials = Array.isArray(store?.social_links)
    ? store.social_links.filter((s) => s?.url)
    : [];

  const instagramEntry = allSocials.find(
    (s) => String(s.platform || "").toLowerCase() === "instagram"
  );

  const instagramUrl = normalizeInstagramUrl(
    instagramEntry?.url || store?.instagram
  );

  const otherSocialLinks = allSocials.filter(
    (s) => String(s.platform || "").toLowerCase() !== "instagram"
  );

  const hasWhatsapp = Boolean(contact?.whatsapp_url);
  const hasInstagram = Boolean(instagramUrl);

  const hasAnyContact =
    hasWhatsapp ||
    hasInstagram ||
    contact?.phone ||
    contact?.website ||
    contact?.email ||
    otherSocialLinks.length > 0;

  if (!hasAnyContact) {
    return null;
  }

  const openLink = async (url) => {
    if (!url) return;
    const normalized =
      url.startsWith("http://") ||
      url.startsWith("https://") ||
      url.startsWith("tel:") ||
      url.startsWith("mailto:")
        ? url
        : `https://${url}`;

    try {
      await Linking.openURL(normalized);
    } catch (error) {
      console.log("ERROR OPEN LINK:", error);
    }
  };

  const handleWhatsappPress = () => {
    if (store?.store_id) {
      fetch(`${API_URL}/stores/${store.store_id}/whatsapp-click`, {
        method: "POST",
      }).catch(() => {});
    }
    openLink(contact.whatsapp_url);
  };

  const secondaryActions = [
    contact?.phone && {
      key: "phone",
      label: "Llamar",
      icon: "call-outline",
      onPress: () => openLink(`tel:${contact.phone}`),
    },
    contact?.website && {
      key: "website",
      label: "Sitio web",
      icon: "globe-outline",
      onPress: () => openLink(contact.website),
    },
    contact?.email && {
      key: "email",
      label: "Correo",
      icon: "mail-outline",
      onPress: () => openLink(`mailto:${contact.email}`),
    },
  ].filter(Boolean);

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>
        Contacto y redes
      </Text>

      {(hasWhatsapp || hasInstagram) && (
        <View style={styles.primaryButtonsRow}>
          {hasWhatsapp && (
            <TouchableOpacity
              style={[
                styles.whatsappButton,
                hasInstagram && styles.primaryButtonHalf,
              ]}
              activeOpacity={0.85}
              onPress={handleWhatsappPress}
            >
              <FontAwesome name="whatsapp" size={21} color="#FFFFFF" />
              <View style={styles.primaryTextBox}>
                <Text style={styles.whatsappTitle} numberOfLines={1}>
                  WhatsApp
                </Text>
                {!hasInstagram && contact.whatsapp ? (
                  <Text style={styles.whatsappSub} numberOfLines={1}>
                    {contact.whatsapp}
                  </Text>
                ) : null}
              </View>
            </TouchableOpacity>
          )}

          {hasInstagram && (
            <TouchableOpacity
              style={[
                styles.instagramButton,
                hasWhatsapp && styles.primaryButtonHalf,
              ]}
              activeOpacity={0.85}
              onPress={() => openLink(instagramUrl)}
            >
              <Ionicons name="logo-instagram" size={21} color="#FFFFFF" />
              <View style={styles.primaryTextBox}>
                <Text style={styles.instagramTitle} numberOfLines={1}>
                  Instagram
                </Text>
              </View>
            </TouchableOpacity>
          )}
        </View>
      )}

      {secondaryActions.length > 0 && (
        <View style={styles.actionsRow}>
          {secondaryActions.map((action) => (
            <TouchableOpacity
              key={action.key}
              style={styles.actionTile}
              activeOpacity={0.8}
              onPress={action.onPress}
            >
              <Ionicons
                name={action.icon}
                size={20}
                color="#A78BFA"
              />
              <Text style={styles.actionLabel}>
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {otherSocialLinks.length > 0 && (
        <View style={styles.socialsRow}>
          {otherSocialLinks.map((social, index) => {
            const iconInfo = getSocialIcon(social.platform);
            return (
              <TouchableOpacity
                key={`${social.platform}-${index}`}
                style={styles.socialChip}
                activeOpacity={0.8}
                onPress={() => openLink(social.url)}
              >
                <Ionicons
                  name={iconInfo.name}
                  size={16}
                  color={iconInfo.color}
                />
                <Text style={styles.socialText}>
                  {social.platform}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 14,
  },

  primaryButtonsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },

  primaryButtonHalf: {
    flex: 1,
    justifyContent: "center",
  },

  whatsappButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#16A34A",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },

  instagramButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#C13584",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },

  primaryTextBox: {
    marginLeft: 10,
    flexShrink: 1,
  },

  whatsappTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  whatsappSub: {
    color: "#DCFCE7",
    fontSize: 12,
    marginTop: 1,
  },

  instagramTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },

  actionTile: {
    flex: 1,
    backgroundColor: "#161618",
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    gap: 5,
  },

  actionLabel: {
    color: "#E4E4E7",
    fontSize: 13,
    fontWeight: "600",
  },

  socialsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 2,
  },

  socialChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#161618",
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    gap: 6,
  },

  socialText: {
    color: "#F4F4F5",
    fontSize: 13,
    fontWeight: "600",
    textTransform: "capitalize",
  },
});