import {
    useContext,
    useEffect,
    useState,
} from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    ScrollView,
    TextInput,
} from "react-native";

import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import {
    RegisterStoreContext,
} from "../../context/RegisterStoreContext";

import {
    getCategories,
} from "../../api/api";

import {
    getSubcategories,
    getTags,
} from "../../services/storesService";

import PrimaryButton from "../common/PrimaryButton";

function normalizeText(text = "") {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

export default function StepTwoCategories() {
    const {
        storeData,
        updateStoreData,
        setStep,
    } = useContext(RegisterStoreContext);

    const [categories, setCategories] = useState([]);
    const [subcategories, setSubcategories] = useState([]);
    const [tags, setTags] = useState([]);

    const [loadingCategories, setLoadingCategories] = useState(true);
    const [loadingSubcategories, setLoadingSubcategories] = useState(false);
    const [loadingTags, setLoadingTags] = useState(true);

    // Estado para acordeones y buscador
    const [expandedCategoryIds, setExpandedCategoryIds] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [tagsExpanded, setTagsExpanded] = useState(false);

    useEffect(() => {
        loadCategories();
        loadTags();

        if (storeData.categories?.length > 0) {
            loadSubcategoriesForCategories(storeData.categories);
            // Abre por defecto la primera categoría seleccionada
            setExpandedCategoryIds([storeData.categories[0]]);
        }
    }, []);

    async function loadCategories() {
        try {
            setLoadingCategories(true);
            const data = await getCategories();
            setCategories(data);
        } catch (error) {
            console.log("ERROR CATEGORIES:", error);
            Alert.alert("Error", "No fue posible cargar las categorías.");
        } finally {
            setLoadingCategories(false);
        }
    }

    async function loadTags() {
        try {
            setLoadingTags(true);
            const data = await getTags();
            setTags(data);
        } catch (error) {
            console.log("ERROR TAGS:", error);
        } finally {
            setLoadingTags(false);
        }
    }

    async function loadSubcategoriesForCategories(categoryIds) {
        try {
            if (!categoryIds || categoryIds.length === 0) {
                setSubcategories([]);
                return;
            }

            setLoadingSubcategories(true);

            const results = await Promise.all(
                categoryIds.map((categoryId) => getSubcategories(categoryId))
            );

            const merged = results.flat();
            const unique = merged.filter(
                (subcategory, index, array) =>
                    index ===
                    array.findIndex(
                        (item) =>
                            item.subcategory_id === subcategory.subcategory_id
                    )
            );

            setSubcategories(unique);
        } catch (error) {
            console.log("ERROR SUBCATEGORIES:", error);
            Alert.alert("Error", "No fue posible cargar las subcategorías.");
            setSubcategories([]);
        } finally {
            setLoadingSubcategories(false);
        }
    }

    async function handleCategoryPress(category) {
        const current = storeData.categories || [];
        const exists = current.includes(category.category_id);

        const updated = exists
            ? current.filter((id) => id !== category.category_id)
            : [...current, category.category_id];

        updateStoreData({
            categories: updated,
            subcategories: [],
        });

        // Si se agrega una categoría, la expandimos automáticamente
        if (!exists) {
            setExpandedCategoryIds((prev) =>
                prev.includes(category.category_id)
                    ? prev
                    : [...prev, category.category_id]
            );
        } else {
            setExpandedCategoryIds((prev) =>
                prev.filter((id) => id !== category.category_id)
            );
        }

        await loadSubcategoriesForCategories(updated);
    }

    function toggleCategoryAccordion(categoryId) {
        setExpandedCategoryIds((prev) =>
            prev.includes(categoryId)
                ? prev.filter((id) => id !== categoryId)
                : [...prev, categoryId]
        );
    }

    function handleSubcategoryPress(subcategory) {
        const current = storeData.subcategories || [];
        const exists = current.includes(subcategory.subcategory_id);

        const updated = exists
            ? current.filter((id) => id !== subcategory.subcategory_id)
            : [...current, subcategory.subcategory_id];

        updateStoreData({
            subcategories: updated,
        });
    }

    function handleTagPress(tag) {
        const current = storeData.tags || [];
        const exists = current.includes(tag.tag_id);

        const updated = exists
            ? current.filter((id) => id !== tag.tag_id)
            : [...current, tag.tag_id];

        updateStoreData({
            tags: updated,
        });
    }

    function handleContinue() {
        if (!storeData.categories || storeData.categories.length === 0) {
            Alert.alert("Categoría", "Selecciona una categoría.");
            return;
        }

        if (!storeData.subcategories || storeData.subcategories.length === 0) {
            Alert.alert("Subcategoría", "Selecciona al menos una subcategoría.");
            return;
        }

        setStep(3);
    }

    const normalizedSearch = normalizeText(searchQuery.trim());
    const selectedTagsCount = storeData.tags?.length || 0;

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
        >
            {/* =========================
                CATEGORÍAS
            ========================= */}
            <Text style={styles.sectionTitle}>
                ¿Qué ofrece tu establecimiento?
            </Text>

            <Text style={styles.sectionSubtitle}>
                Selecciona una o varias categorías principales.
            </Text>

            {loadingCategories ? (
                <ActivityIndicator size="large" color="#8B5CF6" />
            ) : (
                <View style={styles.categoriesContainer}>
                    {categories.map((category) => {
                        const selected = storeData.categories?.includes(
                            category.category_id
                        );

                        return (
                            <TouchableOpacity
                                key={category.category_id}
                                style={[
                                    styles.category,
                                    selected && styles.categorySelected,
                                ]}
                                onPress={() => handleCategoryPress(category)}
                            >
                                <Text
                                    style={[
                                        styles.categoryText,
                                        selected && styles.categoryTextSelected,
                                    ]}
                                >
                                    {category.name}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            )}

            {/* =========================
                SUBCATEGORÍAS (BUSCADOR + ACORDEÓN)
            ========================= */}
            {storeData.categories?.length > 0 && (
                <View style={styles.subcategorySection}>
                    <Text style={styles.sectionTitle}>Subcategorías</Text>
                    <Text style={styles.sectionSubtitle}>
                        Toca cada categoría para ver sus opciones o usa el buscador.
                    </Text>

                    {/* Buscador */}
                    <View style={styles.searchContainer}>
                        <Ionicons
                            name="search-outline"
                            size={18}
                            color="#8A8A8A"
                            style={styles.searchIcon}
                        />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Buscar subcategoría... (ej: café, karaoke)"
                            placeholderTextColor="#71717A"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQuery("")}>
                                <Ionicons
                                    name="close-circle"
                                    size={18}
                                    color="#8A8A8A"
                                />
                            </TouchableOpacity>
                        )}
                    </View>

                    {loadingSubcategories ? (
                        <ActivityIndicator size="small" color="#8B5CF6" />
                    ) : (
                        <View style={styles.accordionsWrapper}>
                            {storeData.categories.map((categoryId) => {
                                const category = categories.find(
                                    (item) => item.category_id === categoryId
                                );

                                if (!category) return null;

                                const allCategorySubs = subcategories.filter(
                                    (sub) => sub.category_id === categoryId
                                );

                                if (allCategorySubs.length === 0) return null;

                                const filteredSubs = normalizedSearch
                                    ? allCategorySubs.filter((sub) =>
                                          normalizeText(sub.name).includes(
                                              normalizedSearch
                                          )
                                      )
                                    : allCategorySubs;

                                // Si hay búsqueda y esta categoría no tiene coincidencias, la ocultamos
                                if (normalizedSearch && filteredSubs.length === 0) {
                                    return null;
                                }

                                const selectedInCat = allCategorySubs.filter((sub) =>
                                    storeData.subcategories?.includes(
                                        sub.subcategory_id
                                    )
                                ).length;

                                // Si el usuario está buscando, abrimos automáticamente las que coincidan
                                const isExpanded =
                                    normalizedSearch.length > 0 ||
                                    expandedCategoryIds.includes(categoryId);

                                return (
                                    <View
                                        key={categoryId}
                                        style={styles.accordionCard}
                                    >
                                        <TouchableOpacity
                                            style={styles.accordionHeader}
                                            activeOpacity={0.8}
                                            onPress={() =>
                                                toggleCategoryAccordion(categoryId)
                                            }
                                        >
                                            <View style={styles.accordionTitleRow}>
                                                <Text style={styles.accordionTitle}>
                                                    {category.name}
                                                </Text>
                                                <View
                                                    style={[
                                                        styles.countBadge,
                                                        selectedInCat > 0 &&
                                                            styles.countBadgeActive,
                                                    ]}
                                                >
                                                    <Text
                                                        style={[
                                                            styles.countBadgeText,
                                                            selectedInCat > 0 &&
                                                                styles.countBadgeTextActive,
                                                        ]}
                                                    >
                                                        {selectedInCat > 0
                                                            ? `${selectedInCat} elegidas`
                                                            : `${allCategorySubs.length}`}
                                                    </Text>
                                                </View>
                                            </View>

                                            <Ionicons
                                                name={
                                                    isExpanded
                                                        ? "chevron-up"
                                                        : "chevron-down"
                                                }
                                                size={20}
                                                color="#A1A1AA"
                                            />
                                        </TouchableOpacity>

                                        {isExpanded && (
                                            <View style={styles.accordionBody}>
                                                {filteredSubs.map((subcategory) => {
                                                    const selected =
                                                        storeData.subcategories?.includes(
                                                            subcategory.subcategory_id
                                                        );

                                                    return (
                                                        <TouchableOpacity
                                                            key={
                                                                subcategory.subcategory_id
                                                            }
                                                            style={[
                                                                styles.subcategory,
                                                                selected &&
                                                                    styles.subcategorySelected,
                                                            ]}
                                                            onPress={() =>
                                                                handleSubcategoryPress(
                                                                    subcategory
                                                                )
                                                            }
                                                        >
                                                            {subcategory.icon &&
                                                            MaterialCommunityIcons.glyphMap[subcategory.icon] ? (
                                                                <MaterialCommunityIcons
                                                                    name={subcategory.icon}
                                                                    size={16}
                                                                    color={selected ? "#C4B5FD" : "#A1A1AA"}
                                                                    style={styles.icon}
                                                                />
                                                            ) : null}

                                                            <Text
                                                                style={[
                                                                    styles.subcategoryText,
                                                                    selected &&
                                                                        styles.subcategoryTextSelected,
                                                                ]}
                                                            >
                                                                {subcategory.name}
                                                            </Text>
                                                        </TouchableOpacity>
                                                    );
                                                })}
                                            </View>
                                        )}
                                    </View>
                                );
                            })}
                        </View>
                    )}
                </View>
            )}

            {/* =========================
                CARACTERÍSTICAS / TAGS (ACORDEÓN)
            ========================= */}
            <View style={styles.tagsSection}>
                <View style={styles.accordionCard}>
                    <TouchableOpacity
                        style={styles.accordionHeader}
                        activeOpacity={0.8}
                        onPress={() => setTagsExpanded((prev) => !prev)}
                    >
                        <View style={styles.accordionTitleRow}>
                            <Text style={styles.accordionTitle}>
                                Características (opcional)
                            </Text>
                            <View
                                style={[
                                    styles.countBadge,
                                    selectedTagsCount > 0 &&
                                        styles.countBadgeActive,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.countBadgeText,
                                        selectedTagsCount > 0 &&
                                            styles.countBadgeTextActive,
                                    ]}
                                >
                                    {selectedTagsCount > 0
                                        ? `${selectedTagsCount} elegidas`
                                        : `${tags.length}`}
                                </Text>
                            </View>
                        </View>

                        <Ionicons
                            name={tagsExpanded ? "chevron-up" : "chevron-down"}
                            size={20}
                            color="#A1A1AA"
                        />
                    </TouchableOpacity>

                    {tagsExpanded && (
                        <View style={styles.accordionBody}>
                            {loadingTags ? (
                                <ActivityIndicator size="small" color="#8B5CF6" />
                            ) : (
                                tags.map((tag) => {
                                    const selected = storeData.tags?.includes(
                                        tag.tag_id
                                    );

                                    return (
                                        <TouchableOpacity
                                            key={tag.tag_id}
                                            style={[
                                                styles.tagChip,
                                                selected && styles.tagChipSelected,
                                            ]}
                                            onPress={() => handleTagPress(tag)}
                                        >
                                            <Text
                                                style={[
                                                    styles.tagChipText,
                                                    selected &&
                                                        styles.tagChipTextSelected,
                                                ]}
                                            >
                                                {tag.name}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })
                            )}
                        </View>
                    )}
                </View>
            </View>

            {/* =========================
                BOTONES ATRÁS / CONTINUAR
            ========================= */}
            <View style={styles.actionsRow}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => setStep(1)}
                >
                    <Text style={styles.backButtonText}>Atrás</Text>
                </TouchableOpacity>

                <View style={{ flex: 1 }}>
                    <PrimaryButton title="Continuar" onPress={handleContinue} />
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0D0D0D",
    },
    contentContainer: {
        padding: 20,
        paddingBottom: 60,
    },
    sectionTitle: {
        color: "#FFFFFF",
        fontSize: 20,
        fontWeight: "700",
        marginBottom: 6,
    },
    sectionSubtitle: {
        color: "#8A8A8A",
        fontSize: 14,
        marginBottom: 16,
    },
    categoriesContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
    },
    category: {
        backgroundColor: "#1A1A1A",
        borderWidth: 1,
        borderColor: "#2B2B2B",
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    categorySelected: {
        backgroundColor: "#7C3AED",
        borderColor: "#7C3AED",
    },
    categoryText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "600",
    },
    categoryTextSelected: {
        color: "#FFFFFF",
    },
    subcategorySection: {
        marginTop: 28,
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#181818",
        borderWidth: 1,
        borderColor: "#2B2B2B",
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
        marginBottom: 14,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        color: "#FFFFFF",
        fontSize: 14,
    },
    accordionsWrapper: {
        gap: 12,
    },
    accordionCard: {
        backgroundColor: "#141414",
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#27272A",
        overflow: "hidden",
    },
    accordionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 14,
        paddingVertical: 14,
    },
    accordionTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    accordionTitle: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
    },
    countBadge: {
        backgroundColor: "#27272A",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
    },
    countBadgeActive: {
        backgroundColor: "#3B1D7A",
    },
    countBadgeText: {
        color: "#A1A1AA",
        fontSize: 12,
        fontWeight: "600",
    },
    countBadgeTextActive: {
        color: "#C4B5FD",
    },
    accordionBody: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        paddingHorizontal: 14,
        paddingBottom: 14,
        paddingTop: 2,
    },
    subcategory: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#1A1A1A",
        borderWidth: 1,
        borderColor: "#2B2B2B",
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 9,
    },
    subcategorySelected: {
        backgroundColor: "#27203D",
        borderColor: "#8B5CF6",
    },
    icon: {
        color: "#FFFFFF",
        marginRight: 6,
        fontSize: 13,
    },
    subcategoryText: {
        color: "#E4E4E7",
        fontSize: 13,
    },
    subcategoryTextSelected: {
        color: "#FFFFFF",
        fontWeight: "700",
    },
    tagsSection: {
        marginTop: 20,
    },
    tagChip: {
        backgroundColor: "#1A1A1A",
        borderWidth: 1,
        borderColor: "#2B2B2B",
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    tagChipSelected: {
        backgroundColor: "#27203D",
        borderColor: "#8B5CF6",
    },
    tagChipText: {
        color: "#E4E4E7",
        fontSize: 13,
    },
    tagChipTextSelected: {
        color: "#FFFFFF",
        fontWeight: "700",
    },
    actionsRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginTop: 24,
        marginHorizontal: 4,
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