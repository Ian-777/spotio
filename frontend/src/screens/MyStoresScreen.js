import {
    useContext,
    useEffect,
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
} from "react-native";

import {
    useFocusEffect,
    useNavigation,
} from "@react-navigation/native";

import {
    AuthContext,
} from "../context/AuthContext";

import {
    getMyStores,
} from "../services/storesService";

import API_URL from "../config/api";
import VerifiedBadge from "../components/common/VerifiedBadge";

const ACCENT_COLOR = "#7C3AED";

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
            setError(
                "No fue posible cargar tus establecimientos."
            );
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

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator
                    size="large"
                    color={ACCENT_COLOR}
                />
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
                    Cuando registres uno, aparecerá aquí.
                </Text>
            </View>
        );
    }

    return (
        <FlatList
            style={styles.container}
            contentContainerStyle={styles.listContent}
            data={stores}
            keyExtractor={(item) => String(item.store_id)}
            renderItem={({ item }) => (
                <TouchableOpacity
                    style={styles.card}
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
                        <Text style={styles.cardTitle}>{item.name}</Text>

                        {item.is_verified && (
                            <View style={styles.verifiedWrapper}>
                                <VerifiedBadge />
                            </View>
                        )}

                        <Text style={styles.cardSubtitle}>
                            {item.locality_name}, {item.city_name}
                        </Text>

                        <View style={styles.roleBadge}>
                            <Text style={styles.roleBadgeText}>
                                {item.role}
                            </Text>
                        </View>
                    </View>
                </TouchableOpacity>
            )}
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
    },

    card: {
        flexDirection: "row",
        backgroundColor: "#171717",
        borderRadius: 16,
        marginBottom: 12,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.06)",
    },

    cardImage: {
        width: 90,
        height: 90,
    },

    cardImagePlaceholder: {
        width: 90,
        height: 90,
        backgroundColor: "#222222",
    },

    cardContent: {
        flex: 1,
        padding: 12,
        justifyContent: "center",
    },

    cardTitle: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },

    verifiedWrapper: {
        marginTop: 6,
    },

    cardSubtitle: {
        color: "#A1A1AA",
        fontSize: 13,
        marginTop: 4,
    },

    roleBadge: {
        alignSelf: "flex-start",
        backgroundColor: "rgba(124,58,237,0.15)",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 3,
        marginTop: 8,
    },

    roleBadgeText: {
        color: ACCENT_COLOR,
        fontSize: 11,
        fontWeight: "700",
        textTransform: "capitalize",
    },
});