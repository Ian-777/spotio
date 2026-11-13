import {
    useContext,
    useState,
    useCallback,
} from "react";

import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    Alert,
    Linking,
} from "react-native";

import {
    useFocusEffect,
    useNavigation,
} from "@react-navigation/native";

import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { getMyStores } from "../services/storesService";
import API_URL from "../config/api";
import VerifiedBadge from "../components/common/VerifiedBadge";

const ACCENT_COLOR = "#7C3AED";
// ⚠️ CAMBIA ESTE NÚMERO POR TU WHATSAPP DE VENTAS/SOPORTE SKODI
const SKODI_WHATSAPP_NUMBER = "573232235227";

export default function MyStoresScreen() {
    const { userToken } = useContext(AuthContext);
    const navigation = useNavigation();

    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadStores = useCallback(async () => {
        try {
            setError(null);
            setLoading(true);
            const data = await getMyStores(userToken);
            setStores(data);
        } catch (err) {
            console.log("ERROR MY STORES:", err);
            setError("No fue posible cargar tus establecimientos.");
        } finally {
            setLoading(false);
        }
    }, [userToken]);

    useFocusEffect(
        useCallback(() => {
            loadStores();
        }, [loadStores])
    );

    function handlePressStore(store) {
        navigation.navigate("StoreAdmin", {
            store_id: store.store_id,
        });
    }

    async function sendPlanWhatsApp(store, planName, priceLabel) {
        const message =
            `¡Hola equipo de SKODI! 👋\n\n` +
            `Quiero actualizar / renovar el plan de mi establecimiento:\n` +
            `• *Negocio:* ${store.name}\n` +
            `• *ID Registro:* #${store.store_id}\n` +
            `• *Plan solicitado:* ${planName} (${priceLabel})\n\n` +
            `Quedo atento para realizar el pago.`;

        const url = `https://wa.me/${SKODI_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

        try {
            const supported = await Linking.canOpenURL(url);
            if (supported) {
                await Linking.openURL(url);
            } else {
                Alert.alert(
                    "WhatsApp no disponible",
                    `Escríbenos al +${SKODI_WHATSAPP_NUMBER} indicando el ID #${store.store_id}.`
                );
            }
        } catch (e) {
            console.log("Error abriendo WhatsApp:", e);
        }
    }

    function handleUpgradePress(store) {
        Alert.alert(
            `Mejorar plan · ${store.name}`,
            "Elige el plan que deseas activar por 30 días:",
            [
                {
                    text: "SKODI Pro ($40.000/mes)",
                    onPress: () =>
                        sendPlanWhatsApp(store, "SKODI Pro", "$40.000 / mes"),
                },
                {
                    text: "★ Pro + Destacado ($65.000/mes)",
                    onPress: () =>
                        sendPlanWhatsApp(
                            store,
                            "SKODI Pro + Destacado",
                            "$65.000 / mes"
                        ),
                },
                {
                    text: "Cancelar",
                    style: "cancel",
                },
            ]
        );
    }

    function getExpirationLabel(store) {
        if (Number(store.plan_id) === 1 || !store.plan_expires_at) {
            return null;
        }
        const expires = new Date(store.plan_expires_at);
        const now = new Date();
        const diffDays = Math.ceil((expires - now) / (1000 * 60 * 60 * 24));

        if (diffDays <= 0) {
            return "Plan vencido";
        }
        return `Vence en ${diffDays} día${diffDays === 1 ? "" : "s"}`;
    }

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={ACCENT_COLOR} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>{error}</Text>
            </View>
        );
    }

    if (stores.length === 0) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.emptyTitle}>
                    Aún no tienes establecimientos
                </Text>
                <Text style={styles.emptySubtitle}>
                    Registra tu negocio para empezar a recibir clientes en SKODI.
                </Text>
                <TouchableOpacity
                    style={styles.registerEmptyBtn}
                    onPress={() => navigation.navigate("RegisterStore")}
                >
                    <Text style={styles.registerEmptyBtnText}>
                        Registrar establecimiento
                    </Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <FlatList
            style={styles.container}
            contentContainerStyle={styles.listContent}
            data={stores}
            keyExtractor={(item) => String(item.store_id)}
            renderItem={({ item }) => {
                const isGold =
                    Number(item.plan_id) === 3 || item.is_featured === true;
                const isPro = Number(item.plan_id) >= 2;
                const expirationText = getExpirationLabel(item);

                return (
                    <View
                        style={[
                            styles.cardWrapper,
                            isGold && styles.cardWrapperGold,
                        ]}
                    >
                        <TouchableOpacity
                            style={styles.cardTop}
                            activeOpacity={0.8}
                            onPress={() => handlePressStore(item)}
                        >
                            {item.cover_image ? (
                                <Image
                                    source={{
                                        uri: `${API_URL}${item.cover_image}`,
                                    }}
                                    style={styles.cardImage}
                                />
                            ) : (
                                <View style={styles.cardImagePlaceholder} />
                            )}

                            <View style={styles.cardContent}>
                                <View style={styles.titleRow}>
                                    <Text style={styles.cardTitle} numberOfLines={1}>
                                        {item.name}
                                    </Text>
                                    <Text style={styles.idTag}>#{item.store_id}</Text>
                                </View>

                                {item.is_verified && (
                                    <View style={styles.verifiedWrapper}>
                                        <VerifiedBadge />
                                    </View>
                                )}

                                <Text style={styles.cardSubtitle}>
                                    {item.locality_name}, {item.city_name}
                                </Text>

                                <View style={styles.badgesRow}>
                                    <View style={styles.roleBadge}>
                                        <Text style={styles.roleBadgeText}>
                                            {item.role}
                                        </Text>
                                    </View>

                                    <View
                                        style={[
                                            styles.planBadge,
                                            isGold && styles.planBadgeGold,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.planBadgeText,
                                                isGold && styles.planBadgeTextGold,
                                            ]}
                                        >
                                            {isGold ? "★ " : ""}
                                            {item.plan_name || "Básico (Gratis)"}
                                        </Text>
                                    </View>
                                </View>

                                {expirationText && (
                                    <Text
                                        style={[
                                            styles.expirationText,
                                            expirationText === "Plan vencido" && {
                                                color: "#EF4444",
                                            },
                                        ]}
                                    >
                                        {expirationText}
                                    </Text>
                                )}
                            </View>
                        </TouchableOpacity>

                        {/* Botón para mejorar o renovar plan (solo para el dueño) */}
                        {item.role === "owner" && (
                            <TouchableOpacity
                                style={[
                                    styles.upgradeBar,
                                    isPro && styles.upgradeBarRenew,
                                ]}
                                activeOpacity={0.85}
                                onPress={() => handleUpgradePress(item)}
                            >
                                <Ionicons
                                    name={isPro ? "refresh-circle" : "sparkles"}
                                    size={18}
                                    color={isPro ? "#C4B5FD" : "#18181B"}
                                />
                                <Text
                                    style={[
                                        styles.upgradeBarText,
                                        isPro && styles.upgradeBarTextRenew,
                                    ]}
                                >
                                    {isPro
                                        ? "Renovar o cambiar plan por WhatsApp"
                                        : "Subir a Pro · Pin dorado y video"}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                );
            }}
        />
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0D0D0D",
    },
    listContent: {
        padding: 16,
    },
    centerContainer: {
        flex: 1,
        backgroundColor: "#0D0D0D",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 30,
    },
    errorText: {
        color: "#EF4444",
        fontSize: 15,
        textAlign: "center",
    },
    emptyTitle: {
        color: "#FFFFFF",
        fontSize: 17,
        fontWeight: "700",
        marginBottom: 6,
        textAlign: "center",
    },
    emptySubtitle: {
        color: "#777777",
        fontSize: 13,
        textAlign: "center",
        marginBottom: 20,
    },
    registerEmptyBtn: {
        backgroundColor: ACCENT_COLOR,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 12,
    },
    registerEmptyBtnText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 14,
    },
    cardWrapper: {
        backgroundColor: "#171717",
        borderRadius: 16,
        marginBottom: 14,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.08)",
    },
    cardWrapperGold: {
        borderColor: "rgba(245,158,11,0.5)",
    },
    cardTop: {
        flexDirection: "row",
    },
    cardImage: {
        width: 96,
        height: "100%",
        minHeight: 105,
    },
    cardImagePlaceholder: {
        width: 96,
        minHeight: 105,
        backgroundColor: "#222222",
    },
    cardContent: {
        flex: 1,
        padding: 12,
        justifyContent: "center",
    },
    titleRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 6,
    },
    cardTitle: {
        flex: 1,
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
    idTag: {
        color: "#71717A",
        fontSize: 12,
        fontWeight: "700",
    },
    verifiedWrapper: {
        marginTop: 5,
    },
    cardSubtitle: {
        color: "#A1A1AA",
        fontSize: 13,
        marginTop: 4,
    },
    badgesRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
        marginTop: 8,
    },
    roleBadge: {
        backgroundColor: "rgba(124,58,237,0.15)",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    roleBadgeText: {
        color: ACCENT_COLOR,
        fontSize: 11,
        fontWeight: "700",
        textTransform: "capitalize",
    },
    planBadge: {
        backgroundColor: "#27272A",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    planBadgeGold: {
        backgroundColor: "rgba(245,158,11,0.2)",
        borderWidth: 1,
        borderColor: "rgba(245,158,11,0.45)",
    },
    planBadgeText: {
        color: "#D4D4D8",
        fontSize: 11,
        fontWeight: "700",
    },
    planBadgeTextGold: {
        color: "#FBBF24",
    },
    expirationText: {
        color: "#10B981",
        fontSize: 11,
        fontWeight: "600",
        marginTop: 6,
    },
    upgradeBar: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: "#F59E0B",
        paddingVertical: 10,
        paddingHorizontal: 12,
    },
    upgradeBarRenew: {
        backgroundColor: "rgba(124,58,237,0.18)",
        borderTopWidth: 1,
        borderTopColor: "rgba(124,58,237,0.35)",
    },
    upgradeBarText: {
        color: "#18181B",
        fontSize: 13,
        fontWeight: "800",
    },
    upgradeBarTextRenew: {
        color: "#C4B5FD",
    },
});