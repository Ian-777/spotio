import {
    useState,
    useEffect,
    useCallback,
} from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from "react-native";

import PrimaryButton from "../common/PrimaryButton";

import {
    getCategories,
    getSubcategories,
    getStoreCategories,
    updateStoreCategories,
} from "../../services/storesService";

const ACCENT_COLOR = "#7C3AED";

export default function CategoriesSection({
    storeId,
    userToken,
    isOwner,
    onSaved,
}) {
    const [allCategories, setAllCategories] = useState([]);
    const [subcategoriesByCat, setSubcategoriesByCat] = useState({});
    const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
    const [selectedSubcategoryIds, setSelectedSubcategoryIds] = useState([]);

    const [loading, setLoading] = useState(true);
    const [loadingSubs, setLoadingSubs] = useState(false);
    const [saving, setSaving] = useState(false);

    const fetchSubcategoriesForCategories = useCallback(
        async (categoryIds, currentCache) => {
            const missingIds = categoryIds.filter(
                (id) => !currentCache[id]
            );

            if (missingIds.length === 0) return currentCache;

            setLoadingSubs(true);
            try {
                const results = await Promise.all(
                    missingIds.map(async (catId) => {
                        const list = await getSubcategories(catId);
                        return [catId, Array.isArray(list) ? list : []];
                    })
                );

                const nextCache = { ...currentCache };
                results.forEach(([catId, list]) => {
                    nextCache[catId] = list;
                });

                setSubcategoriesByCat(nextCache);
                return nextCache;
            } catch (error) {
                console.log("ERROR LOAD SUBCATEGORIES:", error);
                return currentCache;
            } finally {
                setLoadingSubs(false);
            }
        },
        []
    );

    const loadData = useCallback(async () => {
        try {
            setLoading(true);

            const [catalog, assigned] = await Promise.all([
                getCategories(),
                getStoreCategories(userToken, storeId),
            ]);

            const catIds = assigned.category_ids || [];
            const subIds = assigned.subcategory_ids || [];

            setAllCategories(Array.isArray(catalog) ? catalog : []);
            setSelectedCategoryIds(catIds);
            setSelectedSubcategoryIds(subIds);

            if (catIds.length > 0) {
                await fetchSubcategoriesForCategories(catIds, {});
            }
        } catch (error) {
            console.log("ERROR LOAD STORE CATEGORIES:", error);
            Alert.alert(
                "Error",
                "No fue posible cargar las categorías."
            );
        } finally {
            setLoading(false);
        }
    }, [storeId, userToken, fetchSubcategoriesForCategories]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    async function toggleCategory(category) {
        const catId = Number(category.category_id);
        const exists = selectedCategoryIds.includes(catId);

        if (exists) {
            const nextCategoryIds = selectedCategoryIds.filter((id) => id !== catId);
            setSelectedCategoryIds(nextCategoryIds);

            // Quitar también las subcategorías que pertenecían a la categoría desmarcada
            const subsOfRemovedCat = (subcategoriesByCat[catId] || []).map((s) =>
                Number(s.subcategory_id)
            );
            if (subsOfRemovedCat.length > 0) {
                setSelectedSubcategoryIds((prev) =>
                    prev.filter((subId) => !subsOfRemovedCat.includes(subId))
                );
            }
        } else {
            const nextCategoryIds = [...selectedCategoryIds, catId];
            setSelectedCategoryIds(nextCategoryIds);
            await fetchSubcategoriesForCategories(
                nextCategoryIds,
                subcategoriesByCat
            );
        }
    }

    function toggleSubcategory(sub) {
        const subId = Number(sub.subcategory_id);
        setSelectedSubcategoryIds((prev) =>
            prev.includes(subId)
                ? prev.filter((id) => id !== subId)
                : [...prev, subId]
        );
    }

    async function handleSave() {
        if (selectedCategoryIds.length === 0) {
            Alert.alert(
                "Categoría requerida",
                "Selecciona al menos una categoría para tu establecimiento."
            );
            return;
        }

        try {
            setSaving(true);

            const updated = await updateStoreCategories(
                userToken,
                storeId,
                selectedCategoryIds,
                selectedSubcategoryIds
            );

            setSelectedCategoryIds(updated.category_ids || selectedCategoryIds);
            setSelectedSubcategoryIds(
                updated.subcategory_ids || selectedSubcategoryIds
            );

            if (onSaved) {
                await onSaved();
            }

            Alert.alert(
                "Listo",
                "Las categorías y subcategorías fueron actualizadas."
            );
        } catch (error) {
            console.log("ERROR SAVE CATEGORIES:", error);
            Alert.alert(
                "Error",
                error.message ||
                    "No fue posible guardar las categorías."
            );
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={ACCENT_COLOR} />
            </View>
        );
    }

    const selectedCategoriesObjects = allCategories.filter((cat) =>
        selectedCategoryIds.includes(Number(cat.category_id))
    );

    return (
        <View style={styles.wrapper}>
            <Text style={styles.sectionTitle}>Categorías</Text>
            <Text style={styles.helper}>
                Selecciona una o varias categorías en las que encaje tu establecimiento.
            </Text>

            <View style={styles.chipsContainer}>
                {allCategories.map((cat) => {
                    const catId = Number(cat.category_id);
                    const selected = selectedCategoryIds.includes(catId);

                    return (
                        <TouchableOpacity
                            key={catId}
                            style={[
                                styles.chip,
                                selected && styles.chipSelected,
                            ]}
                            disabled={!isOwner}
                            onPress={() => toggleCategory(cat)}
                        >
                            <Text
                                style={[
                                    styles.chipText,
                                    selected && styles.chipTextSelected,
                                ]}
                            >
                                {cat.name}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 28 }]}>
                Subcategorías
            </Text>
            <Text style={styles.helper}>
                Elige las especialidades o subcategorías dentro de tus categorías seleccionadas.
            </Text>

            {selectedCategoriesObjects.length === 0 ? (
                <View style={styles.emptyBox}>
                    <Text style={styles.emptyText}>
                        Selecciona primero al menos una categoría arriba para ver sus subcategorías.
                    </Text>
                </View>
            ) : loadingSubs ? (
                <ActivityIndicator
                    size="small"
                    color={ACCENT_COLOR}
                    style={{ marginVertical: 16 }}
                />
            ) : (
                selectedCategoriesObjects.map((cat) => {
                    const catId = Number(cat.category_id);
                    const subs = subcategoriesByCat[catId] || [];

                    return (
                        <View key={catId} style={styles.subGroup}>
                            <Text style={styles.subGroupTitle}>
                                {cat.name}
                            </Text>

                            {subs.length === 0 ? (
                                <Text style={styles.noSubsText}>
                                    Sin subcategorías disponibles.
                                </Text>
                            ) : (
                                <View style={styles.chipsContainer}>
                                    {subs.map((sub) => {
                                        const subId = Number(sub.subcategory_id);
                                        const selected =
                                            selectedSubcategoryIds.includes(subId);

                                        return (
                                            <TouchableOpacity
                                                key={subId}
                                                style={[
                                                    styles.chip,
                                                    selected && styles.chipSelected,
                                                ]}
                                                disabled={!isOwner}
                                                onPress={() => toggleSubcategory(sub)}
                                            >
                                                <Text
                                                    style={[
                                                        styles.chipText,
                                                        selected &&
                                                            styles.chipTextSelected,
                                                    ]}
                                                >
                                                    {sub.name}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            )}
                        </View>
                    );
                })
            )}

            {isOwner ? (
                <View style={styles.saveButtonContainer}>
                    <PrimaryButton
                        title={
                            saving
                                ? "Guardando..."
                                : "Guardar categorías"
                        }
                        onPress={handleSave}
                        disabled={saving}
                    />
                </View>
            ) : (
                <Text style={styles.readOnlyText}>
                    Solo el propietario puede editar las categorías.
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        paddingBottom: 40,
    },

    centerContainer: {
        paddingVertical: 40,
        alignItems: "center",
    },

    sectionTitle: {
        color: "#FFFFFF",
        fontSize: 17,
        fontWeight: "700",
        marginBottom: 4,
    },

    helper: {
        color: "#71717A",
        fontSize: 13,
        marginBottom: 14,
        lineHeight: 18,
    },

    chipsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
    },

    chip: {
        backgroundColor: "#181818",
        borderWidth: 1,
        borderColor: "#2B2B2B",
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 9,
    },

    chipSelected: {
        backgroundColor: "rgba(124,58,237,0.15)",
        borderColor: ACCENT_COLOR,
    },

    chipText: {
        color: "#FFFFFF",
        fontSize: 13,
    },

    chipTextSelected: {
        color: ACCENT_COLOR,
        fontWeight: "700",
    },

    subGroup: {
        marginBottom: 18,
        backgroundColor: "#141414",
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.06)",
    },

    subGroupTitle: {
        color: "#C4B5FD",
        fontSize: 13,
        fontWeight: "700",
        marginBottom: 10,
    },

    noSubsText: {
        color: "#71717A",
        fontSize: 12,
    },

    emptyBox: {
        backgroundColor: "#171717",
        borderRadius: 12,
        padding: 14,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.06)",
    },

    emptyText: {
        color: "#71717A",
        fontSize: 13,
        lineHeight: 18,
    },

    saveButtonContainer: {
        marginTop: 24,
    },

    readOnlyText: {
        color: "#71717A",
        fontSize: 12,
        marginTop: 20,
        textAlign: "center",
    },
});