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
} from "react-native";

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

export default function StepTwoCategories() {

    const {
        storeData,
        updateStoreData,
        setStep,
    } = useContext(
        RegisterStoreContext
    );

    const [categories, setCategories] =
        useState([]);

    const [subcategories, setSubcategories] =
        useState([]);

    const [loadingCategories, setLoadingCategories] =
        useState(true);

    const [loadingSubcategories, setLoadingSubcategories] =
        useState(false);

    const [tags, setTags] =
        useState([]);

    const [loadingTags, setLoadingTags] =
        useState(true);

    useEffect(() => {
        loadCategories();
        loadTags();
        if (storeData.categories?.length > 0) {
            loadSubcategoriesForCategories(storeData.categories);
        }
    }, []);

    async function loadCategories() {

        try {

            setLoadingCategories(true);

            const data =
                await getCategories();

            setCategories(data);

        } catch (error) {

            console.log(
                "ERROR CATEGORIES:",
                error
            );

            Alert.alert(
                "Error",
                "No fue posible cargar las categorías."
            );

        } finally {

            setLoadingCategories(false);

        }

    }

    async function loadTags() {

        try {

            setLoadingTags(true);

            const data =
                await getTags();

            setTags(data);

        } catch (error) {

            console.log(
                "ERROR TAGS:",
                error
            );

        } finally {

            setLoadingTags(false);

        }

    }

    function handleTagPress(tag) {

        const current =
            storeData.tags || [];

        const exists =
            current.includes(tag.tag_id);

        const updated =
            exists
                ? current.filter(
                    (id) => id !== tag.tag_id
                )
                : [
                    ...current,
                    tag.tag_id,
                ];

        updateStoreData({
            tags: updated,
        });

    }

    async function handleCategoryPress(
        category
    ) {

        const current =
            storeData.categories || [];

        const exists =
            current.includes(
                category.category_id
            );

        const updated =
            exists
                ? current.filter(
                    (id) =>
                        id !== category.category_id
                )
                : [
                    ...current,
                    category.category_id,
                ];

        updateStoreData({
            categories: updated,
            subcategories: [],
        });

        await loadSubcategoriesForCategories(
            updated
        );

    }

    async function loadSubcategoriesForCategories(
        categoryIds
    ) {

        try {

            if (
                !categoryIds ||
                categoryIds.length === 0
            ) {
                setSubcategories([]);
                return;
            }

            setLoadingSubcategories(true);

            const results =
                await Promise.all(
                    categoryIds.map(
                        (categoryId) =>
                            getSubcategories(
                                categoryId
                            )
                    )
                );

            const merged =
                results.flat();

            const unique =
                merged.filter(
                    (subcategory, index, array) =>
                        index ===
                        array.findIndex(
                            (item) =>
                                item.subcategory_id ===
                                subcategory.subcategory_id
                        )
                );

            setSubcategories(unique);

        } catch (error) {

            console.log(
                "ERROR SUBCATEGORIES:",
                error
            );

            Alert.alert(
                "Error",
                "No fue posible cargar las subcategorías."
            );

            setSubcategories([]);

        } finally {

            setLoadingSubcategories(false);

        }

    }

    function handleSubcategoryPress(
        subcategory
    ) {

        const current =
            storeData.subcategories || [];

        const exists =
            current.includes(
                subcategory.subcategory_id
            );

        const updated =
            exists
                ? current.filter(
                    (id) =>
                        id !==
                        subcategory.subcategory_id
                )
                : [
                    ...current,
                    subcategory.subcategory_id,
                ];

        updateStoreData({
            subcategories: updated,
        });

    }

    function handleContinue() {

        if (
            !storeData.categories ||
            storeData.categories.length === 0
        ) {

            Alert.alert(
                "Categoría",
                "Selecciona una categoría."
            );

            return;

        }

        if (
            !storeData.subcategories ||
            storeData.subcategories.length === 0
        ) {

            Alert.alert(
                "Subcategoría",
                "Selecciona al menos una subcategoría."
            );

            return;

        }

        console.log(
            "STEP 2 DATA:",
            storeData
        );

        setStep(3);

    }

    return (

        <ScrollView style={styles.container}>

            <Text style={styles.sectionTitle}>
                ¿Qué ofrece tu establecimiento?
            </Text>

            <Text style={styles.sectionSubtitle}>
                Selecciona una categoría principal.
            </Text>

            {loadingCategories ? (

                <ActivityIndicator
                    size="large"
                    color="#8B5CF6"
                />

            ) : (

                <View style={styles.categoriesContainer}>

                    {categories.map(
                        (category) => {

                            const selected =
                                storeData.categories?.includes(
                                    category.category_id
                                );

                            return (

                                <TouchableOpacity
                                    key={
                                        category.category_id
                                    }
                                    style={[
                                        styles.category,
                                        selected &&
                                        styles.categorySelected,
                                    ]}
                                    onPress={() =>
                                        handleCategoryPress(
                                            category
                                        )
                                    }
                                >

                                    <Text
                                        style={[
                                            styles.categoryText,
                                            selected &&
                                            styles.categoryTextSelected,
                                        ]}
                                    >
                                        {category.name}
                                    </Text>

                                </TouchableOpacity>

                            );

                        }
                    )}

                </View>

            )}

            {storeData.categories?.length > 0 && (

                <View style={styles.subcategorySection}>

                    <Text style={styles.sectionTitle}>
                        Subcategorías
                    </Text>

                    <Text style={styles.sectionSubtitle}>
                        Puedes seleccionar una o varias.
                    </Text>

                    {loadingSubcategories ? (

                        <ActivityIndicator
                            size="small"
                            color="#8B5CF6"
                        />

                    ) : (

                        <View style={styles.subcategoriesContainer}>

                            {storeData.categories.map(
                                (categoryId) => {

                                    const category =
                                        categories.find(
                                            (item) =>
                                                item.category_id ===
                                                categoryId
                                        );

                                    if (!category) {
                                        return null;
                                    }

                                    const categorySubcategories =
                                        subcategories.filter(
                                            (subcategory) =>
                                                subcategory.category_id ===
                                                categoryId
                                        );

                                    if (
                                        categorySubcategories.length === 0
                                    ) {
                                        return null;
                                    }

                                    return (
                                        <View
                                            key={categoryId}
                                            style={
                                                styles.subcategoryGroup
                                            }
                                        >

                                            <Text
                                                style={
                                                    styles.subcategoryGroupTitle
                                                }
                                            >
                                                {category.name}
                                            </Text>

                                            <View
                                                style={
                                                    styles.subcategoryGroupContainer
                                                }
                                            >

                                                {categorySubcategories.map(
                                                    (subcategory) => {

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

                                                                <Text
                                                                    style={styles.icon}
                                                                >
                                                                    {subcategory.icon}
                                                                </Text>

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

                                                    }
                                                )}

                                            </View>

                                        </View>
                                    );

                                }
                            )}

                        </View>

                    )}

                </View>

            )}

            <View style={styles.tagsSection}>

                <Text style={styles.sectionTitle}>
                    Características (opcional)
                </Text>

                <Text style={styles.sectionSubtitle}>
                    Selecciona lo que aplique a tu establecimiento.
                </Text>

                {loadingTags ? (

                    <ActivityIndicator
                        size="small"
                        color="#8B5CF6"
                    />

                ) : (

                    <View style={styles.tagsContainer}>

                        {tags.map(
                            (tag) => {

                                const selected =
                                    storeData.tags?.includes(
                                        tag.tag_id
                                    );

                                return (

                                    <TouchableOpacity
                                        key={tag.tag_id}
                                        style={[
                                            styles.tagChip,
                                            selected &&
                                            styles.tagChipSelected,
                                        ]}
                                        onPress={() =>
                                            handleTagPress(tag)
                                        }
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

                            }
                        )}

                    </View>

                )}

            </View>

            <View style={styles.actionsRow}>

                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => setStep(1)}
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
            padding: 20,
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

        subcategoriesContainer: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 10,
        },

        subcategory: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#1A1A1A",
            borderWidth: 1,
            borderColor: "#2B2B2B",
            borderRadius: 14,
            paddingHorizontal: 14,
            paddingVertical: 11,
        },

        subcategorySelected: {
            backgroundColor: "#27203D",
            borderColor: "#8B5CF6",
        },

        icon: {
            color: "#FFFFFF",
            marginRight: 7,
            fontSize: 13,
        },

        subcategoryText: {
            color: "#FFFFFF",
            fontSize: 14,
        },

        subcategoryTextSelected: {
            color: "#FFFFFF",
            fontWeight: "700",
        },

        subcategoryGroup: {
            marginBottom: 24,
        },

        subcategoryGroupTitle: {
            color: "#8B5CF6",
            fontSize: 16,
            fontWeight: "700",
            marginBottom: 12,
        },

        subcategoryGroupContainer: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 10,
        },

        contentContainer: {
            paddingBottom: 70,
        },

        actionsRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            marginTop: 10,
            marginHorizontal: 4,
            marginBottom: 50,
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

        tagsSection: {
            marginTop: 28,
        },

        tagsContainer: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 10,
        },

        tagChip: {
            backgroundColor: "#1A1A1A",
            borderWidth: 1,
            borderColor: "#2B2B2B",
            borderRadius: 20,
            paddingHorizontal: 14,
            paddingVertical: 9,
        },

        tagChipSelected: {
            backgroundColor: "#27203D",
            borderColor: "#8B5CF6",
        },

        tagChipText: {
            color: "#FFFFFF",
            fontSize: 13,
        },

        tagChipTextSelected: {
            color: "#FFFFFF",
            fontWeight: "700",
        },

    });