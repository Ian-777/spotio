import {
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    Alert,
} from "react-native";

import API_URL from "../../config/api";

import {
    RegisterStoreContext,
} from "../../context/RegisterStoreContext";

import {
    AuthContext,
} from "../../context/AuthContext";

import {
    useNavigation,
} from "@react-navigation/native";

import {
    getCategories,
} from "../../api/api";

import {
    getSubcategories,
    uploadStoreVideo,
} from "../../services/storesService";

export default function StepSevenConfirm() {

    const {
        storeData,
    } = useContext(
        RegisterStoreContext
    );

    const {
        userToken,
    } = useContext(
        AuthContext
    );

    const [publishing, setPublishing] =
        useState(false);

    const [publishStage, setPublishStage] =
        useState("");

    const [published, setPublished] =
        useState(false);

    // Se actualiza al instante, a diferencia del estado.
    const publishLock =
        useRef(false);

    const navigation =
        useNavigation();

    const [categories, setCategories] =
        useState([]);

    const [subcategories, setSubcategories] =
        useState([]);

    useEffect(() => {
        loadCategoryNames();
    }, []);

    async function loadCategoryNames() {

        try {

            const categoryData =
                await getCategories();

            setCategories(categoryData);

            const categoryIds =
                storeData.categories || [];

            if (
                categoryIds.length === 0
            ) {
                return;
            }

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
                "ERROR CONFIRMATION CATEGORIES:",
                error
            );

        }

    }

    function handleEditStep(step) {
        // Más adelante podremos editar
        // directamente cada sección.
        console.log(
            "EDIT STEP:",
            step
        );
    }

    async function handlePublish() {

        try {

            if (!storeData.name?.trim()) {

                Alert.alert(
                    "Información incompleta",
                    "El establecimiento debe tener un nombre."
                );

                return;
            }

            if (!storeData.city_id) {

                Alert.alert(
                    "Información incompleta",
                    "Debes seleccionar una ciudad."
                );

                return;
            }

            if (!storeData.locality_id) {

                Alert.alert(
                    "Información incompleta",
                    "Debes seleccionar una localidad."
                );

                return;
            }

            if (
                !storeData.categories ||
                storeData.categories.length === 0
            ) {

                Alert.alert(
                    "Categoría",
                    "Selecciona al menos una categoría."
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


            if (publishLock.current) {
                return;
            }

            publishLock.current = true;

            setPublishing(true);

            setPublishStage("Creando establecimiento…");

            const formData = new FormData();


            // =========================
            // INFORMACIÓN BÁSICA
            // =========================

            formData.append(
                "name",
                storeData.name.trim()
            );

            formData.append(
                "address",
                storeData.address || ""
            );


            // =========================
            // UBICACIÓN
            // =========================

            formData.append(
                "city_id",
                String(storeData.city_id)
            );

            formData.append(
                "locality_id",
                String(storeData.locality_id)
            );

            if (storeData.neighborhood_id) {

                formData.append(
                    "neighborhood_id",
                    String(storeData.neighborhood_id)
                );

            } else {

                formData.append(
                    "neighborhood_id",
                    ""
                );

            }

            if (
                storeData.latitude !== null &&
                storeData.latitude !== undefined
            ) {

                formData.append(
                    "latitude",
                    String(storeData.latitude)
                );

            }

            if (
                storeData.longitude !== null &&
                storeData.longitude !== undefined
            ) {

                formData.append(
                    "longitude",
                    String(storeData.longitude)
                );

            }


            // =========================
            // DESCRIPCIÓN
            // =========================

            formData.append(
                "description",
                storeData.description || ""
            );


            // =========================
            // CONTACTO
            // =========================

            formData.append(
                "phone",
                storeData.phone || ""
            );

            formData.append(
                "whatsapp",
                storeData.whatsapp || ""
            );

            formData.append(
                "email",
                storeData.email || ""
            );

            formData.append(
                "website",
                storeData.website || ""
            );


            // =========================
            // RELACIONES
            // =========================

            formData.append(
                "categories",
                JSON.stringify(
                    storeData.categories || []
                )
            );

            formData.append(
                "subcategories",
                JSON.stringify(
                    storeData.subcategories || []
                )
            );

            formData.append(
                "tags",
                JSON.stringify(
                    storeData.tags || []
                )
            );

            formData.append(
                "hours",
                JSON.stringify(
                    storeData.hours || []
                )
            );


            // =========================
            // FOTO DE PORTADA
            // =========================

            if (storeData.coverImage) {

                formData.append(
                    "coverImage",
                    {
                        uri: storeData.coverImage,
                        name: "cover.jpg",
                        type: "image/jpeg",
                    }
                );

            }


            // =========================
            // GALERÍA
            // =========================

            if (
                storeData.gallery &&
                storeData.gallery.length > 0
            ) {

                storeData.gallery.forEach(
                    (uri, index) => {

                        formData.append(
                            "gallery",
                            {
                                uri,
                                name: `gallery-${index}.jpg`,
                                type: "image/jpeg",
                            }
                        );

                    }
                );

            }


            console.log(
                "📤 ENVIANDO ESTABLECIMIENTO..."
            );

            console.log(
                "🚀 CREATE STORE URL:",
                `${API_URL}/stores`
            );


            const response = await fetch(
                `${API_URL}/stores`,
                {
                    method: "POST",

                    body: formData,

                    headers: {
                        Accept: "application/json",
                        Authorization: `Bearer ${userToken}`,
                    },
                }
            );


            const data =
                await response.json();


            console.log(
                "📥 RESPUESTA CREATE STORE:",
                data
            );


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "No fue posible crear el establecimiento."
                );

            }


            let videoFailed = false;

            if (
                storeData.video &&
                data.store?.store_id
            ) {

                try {

                    setPublishStage("Subiendo video…");

                    await uploadStoreVideo(
                        userToken,
                        data.store.store_id,
                        storeData.video
                    );

                } catch (videoError) {

                    console.log(
                        "ERROR SUBIENDO VIDEO:",
                        videoError
                    );

                    videoFailed = true;

                }

            }

            setPublished(true);

            Alert.alert(
                "¡Establecimiento creado!",
                videoFailed
                    ? "Tu establecimiento fue registrado, pero no se pudo subir el video. Puedes agregarlo desde Perfil → Mis establecimientos → Fotos."
                    : "Tu establecimiento fue registrado correctamente en Spotio.",
                [
                    {
                        text: "Ver mis establecimientos",
                        onPress: () =>
                            navigation.replace("MyStores"),
                    },
                ],
                { cancelable: false }
            );


            console.log(
                "✅ ESTABLECIMIENTO CREADO:",
                data.store
            );


        } catch (error) {

            console.error(
                "❌ ERROR PUBLICANDO:",
                error
            );


            publishLock.current = false;

            Alert.alert(
                "Error",
                error.message ||
                "No fue posible crear el establecimiento."
            );

        } finally {

            setPublishing(false);

            setPublishStage("");

        }

    }

    function formatHours() {

        if (
            !storeData.hours ||
            storeData.hours.length === 0
        ) {
            return "Sin horarios";
        }

        return storeData.hours
            .filter(
                (day) => day.enabled
            )
            .map(
                (day) =>
                    `${day.day}: ${day.open} - ${day.close}`
            )
            .join("\n");

    }

    //temporal
    console.log(
        "STEP 7 PHOTOS:",
        {
            coverImage:
                storeData.coverImage,

            gallery:
                storeData.gallery,
        }
    );
    //hasta aqui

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
                Revisa tu establecimiento
            </Text>

            <Text
                style={styles.sectionSubtitle}
            >
                Comprueba que toda la información sea correcta antes de continuar.
            </Text>

            {/* =========================
          INFORMACIÓN BÁSICA
      ========================= */}

            <View style={styles.card}>

                <View style={styles.cardHeader}>

                    <Text style={styles.cardTitle}>
                        Información básica
                    </Text>

                    <TouchableOpacity
                        onPress={() =>
                            handleEditStep(1)
                        }
                    >

                        <Text style={styles.editText}>
                            Editar
                        </Text>

                    </TouchableOpacity>

                </View>

                <Text style={styles.label}>
                    Nombre
                </Text>

                <Text style={styles.value}>
                    {storeData.name ||
                        "Sin nombre"}
                </Text>

                <Text style={styles.label}>
                    Dirección
                </Text>

                <Text style={styles.value}>
                    {storeData.address ||
                        "Sin dirección"}
                </Text>

                {storeData.description ? (

                    <>
                        <Text style={styles.label}>
                            Descripción
                        </Text>

                        <Text style={styles.value}>
                            {storeData.description}
                        </Text>
                    </>

                ) : null}

            </View>

            {/* =========================
          CATEGORÍAS
      ========================= */}

            <View style={styles.card}>

                <View style={styles.cardHeader}>

                    <Text style={styles.cardTitle}>
                        Categorías
                    </Text>

                    <TouchableOpacity
                        onPress={() =>
                            handleEditStep(2)
                        }
                    >

                        <Text style={styles.editText}>
                            Editar
                        </Text>

                    </TouchableOpacity>

                </View>

                <Text style={styles.label}>
                    Categorías seleccionadas
                </Text>

                <View style={styles.tagsContainer}>

                    {storeData.categories &&
                        storeData.categories.length > 0 ? (

                        storeData.categories.map(
                            (categoryId) => {

                                const category =
                                    categories.find(
                                        (item) =>
                                            item.category_id ===
                                            categoryId
                                    );

                                return (
                                    <View
                                        key={categoryId}
                                        style={styles.confirmTag}
                                    >

                                        <Text
                                            style={styles.confirmTagText}
                                        >
                                            {category
                                                ? category.name
                                                : `Categoría ${categoryId}`}
                                        </Text>

                                    </View>
                                );

                            }
                        )

                    ) : (

                        <Text style={styles.value}>
                            Sin categorías
                        </Text>

                    )}

                </View>

                <Text style={styles.label}>
                    Subcategorías
                </Text>

                <View style={styles.tagsContainer}>

                    {storeData.subcategories &&
                        storeData.subcategories.length > 0 ? (

                        storeData.subcategories.map(
                            (subcategoryId) => {

                                const subcategory =
                                    subcategories.find(
                                        (item) =>
                                            item.subcategory_id ===
                                            subcategoryId
                                    );

                                return (
                                    <View
                                        key={subcategoryId}
                                        style={styles.confirmTag}
                                    >

                                        <Text
                                            style={styles.confirmTagText}
                                        >
                                            {subcategory
                                                ? subcategory.name
                                                : `Subcategoría ${subcategoryId}`}
                                        </Text>

                                    </View>
                                );

                            }
                        )

                    ) : (

                        <Text style={styles.value}>
                            Sin subcategorías
                        </Text>

                    )}

                </View>

            </View>

            {/* =========================
          CONTACTO
      ========================= */}

            <View style={styles.card}>

                <View style={styles.cardHeader}>

                    <Text style={styles.cardTitle}>
                        Contacto
                    </Text>

                    <TouchableOpacity
                        onPress={() =>
                            handleEditStep(3)
                        }
                    >

                        <Text style={styles.editText}>
                            Editar
                        </Text>

                    </TouchableOpacity>

                </View>

                <Text style={styles.label}>
                    Teléfono
                </Text>

                <Text style={styles.value}>
                    {storeData.phone ||
                        "No especificado"}
                </Text>

                <Text style={styles.label}>
                    WhatsApp
                </Text>

                <Text style={styles.value}>
                    {storeData.whatsapp ||
                        "No especificado"}
                </Text>

                <Text style={styles.label}>
                    Correo
                </Text>

                <Text style={styles.value}>
                    {storeData.email ||
                        "No especificado"}
                </Text>

                <Text style={styles.label}>
                    Sitio web
                </Text>

                <Text style={styles.value}>
                    {storeData.website ||
                        "No especificado"}
                </Text>

            </View>

            {/* =========================
          HORARIOS
      ========================= */}

            <View style={styles.card}>

                <View style={styles.cardHeader}>

                    <Text style={styles.cardTitle}>
                        Horarios
                    </Text>

                    <TouchableOpacity
                        onPress={() =>
                            handleEditStep(4)
                        }
                    >

                        <Text style={styles.editText}>
                            Editar
                        </Text>

                    </TouchableOpacity>

                </View>

                <Text style={styles.hoursText}>
                    {formatHours()}
                </Text>

            </View>

            {/* =========================
          FOTOS
      ========================= */}

            <View style={styles.card}>

                <View style={styles.cardHeader}>

                    <Text style={styles.cardTitle}>
                        Fotos
                    </Text>

                    <TouchableOpacity
                        onPress={() =>
                            handleEditStep(5)
                        }
                    >

                        <Text style={styles.editText}>
                            Editar
                        </Text>

                    </TouchableOpacity>

                </View>

                {storeData.coverImage ? (

                    <View>

                        <Text style={styles.photoLabel}>
                            Foto de portada
                        </Text>

                        <Image
                            source={{
                                uri: storeData.coverImage,
                            }}
                            style={styles.coverImage}
                        />

                    </View>

                ) : (

                    <Text style={styles.value}>
                        Sin foto de portada
                    </Text>

                )}

                {storeData.gallery &&
                    storeData.gallery.length > 0 ? (

                    <View style={styles.gallerySection}>

                        <Text style={styles.photoLabel}>
                            Galería ({storeData.gallery.length})
                        </Text>

                        <View style={styles.gallery}>

                            {storeData.gallery.map(
                                (uri, index) => (

                                    <Image
                                        key={`${uri}-${index}`}
                                        source={{
                                            uri: uri,
                                        }}
                                        style={
                                            styles.galleryImage
                                        }
                                    />

                                )
                            )}

                        </View>

                    </View>

                ) : (

                    <Text style={styles.value}>
                        No hay fotos en la galería.
                    </Text>

                )}

            </View>

            {/* =========================
          UBICACIÓN
      ========================= */}

            <View style={styles.card}>

                <View style={styles.cardHeader}>

                    <Text style={styles.cardTitle}>
                        Ubicación
                    </Text>

                    <TouchableOpacity
                        onPress={() =>
                            handleEditStep(6)
                        }
                    >

                        <Text style={styles.editText}>
                            Editar
                        </Text>

                    </TouchableOpacity>

                </View>

                <Text style={styles.label}>
                    Dirección
                </Text>

                <Text style={styles.value}>
                    {storeData.address ||
                        "Sin dirección"}
                </Text>

                <Text style={styles.label}>
                    Ubicación en el mapa
                </Text>

                <Text style={styles.coordinates}>
                    {storeData.latitude !== null &&
                        storeData.longitude !== null
                        ? "Ubicación seleccionada correctamente"
                        : "Sin ubicación"}
                </Text>

            </View>

            {/* =========================
                PUBLICAR
              ========================= */}

            <TouchableOpacity
                style={[
                    styles.publishButton,
                    (publishing || published) && { opacity: 0.6 },
                ]}
                disabled={publishing || published}
                onPress={
                    handlePublish
                }
            >

                <Text
                    style={styles.publishButtonText}
                >
                    {publishing
                        ? publishStage
                        : "Publicar establecimiento"}
                </Text>

            </TouchableOpacity>

            <Text
                style={styles.bottomText}
            >
                Al publicar, tu establecimiento quedará listo para ser registrado en Spotio.
            </Text>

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
            paddingBottom: 80,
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

        card: {
            backgroundColor: "#181818",
            borderRadius: 16,
            padding: 16,
            marginBottom: 14,
            borderWidth: 1,
            borderColor: "#2A2A2A",
        },

        cardHeader: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 18,
        },

        cardTitle: {
            color: "#FFFFFF",
            fontSize: 18,
            fontWeight: "700",
        },

        editText: {
            color: "#8B5CF6",
            fontSize: 14,
            fontWeight: "700",
        },

        label: {
            color: "#71717A",
            fontSize: 12,
            marginTop: 10,
            marginBottom: 4,
        },

        value: {
            color: "#FFFFFF",
            fontSize: 15,
            lineHeight: 21,
        },

        hoursText: {
            color: "#FFFFFF",
            fontSize: 15,
            lineHeight: 25,
        },

        coverImage: {
            width: "100%",
            height: 190,
            borderRadius: 12,
        },

        gallery: {
            flexDirection: "row",
            flexWrap: "wrap",
        },

        galleryImage: {
            width: 100,
            height: 100,
            borderRadius: 10,
            marginRight: 8,
            marginBottom: 8,
        },

        publishButton: {
            backgroundColor: "#7C3AED",
            height: 56,
            borderRadius: 14,
            justifyContent: "center",
            alignItems: "center",
            marginTop: 10,
            marginHorizontal: 4,
        },

        publishButtonText: {
            color: "#FFFFFF",
            fontSize: 16,
            fontWeight: "700",
        },

        bottomText: {
            color: "#71717A",
            fontSize: 12,
            textAlign: "center",
            lineHeight: 18,
            marginTop: 14,
            paddingHorizontal: 15,
        },

        photoLabel: {
            color: "#A1A1AA",
            fontSize: 13,
            fontWeight: "600",
            marginBottom: 8,
        },

        gallerySection: {
            marginTop: 18,
        },

    });