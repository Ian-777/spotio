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
    Linking,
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

// ⚠️ CAMBIA ESTE NÚMERO POR TU WHATSAPP DE VENTAS/SOPORTE SKODI (con código de país 57)
const SKODI_WHATSAPP_NUMBER = "573232235227";

const PLANS = [
    {
        id: 1,
        name: "Básico (Gratis)",
        priceLabel: "$0 / mes",
        badge: "Gratis",
        features: [
            "Aparición en mapa y búsqueda",
            "Hasta 3 fotos en galería",
            "Horarios y ubicación",
        ],
    },
    {
        id: 2,
        name: "SKODI Pro",
        priceLabel: "$10.000 / mes",
        badge: "Recomendado",
        features: [
            "Pin destacado en el mapa",
            "Video promocional en tu perfil",
            "Botón directo a tu WhatsApp",
            "Hasta 10 fotos en galería",
        ],
    },
    {
        id: 3,
        name: "SKODI Pro + Destacado",
        priceLabel: "$20.000 / mes",
        badge: "Máxima visibilidad",
        features: [
            "Todo lo del plan SKODI Pro",
            "Aparición en sección Destacados del Inicio",
            "Prioridad en búsquedas",
        ],
    },
];

export default function StepSevenConfirm() {

    const {
        storeData,
        setStep,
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

    // Por defecto seleccionamos el Plan Pro (id: 2)
    const [selectedPlanId, setSelectedPlanId] =
        useState(2);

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
            const categoryData = await getCategories();
            setCategories(categoryData);

            const categoryIds = storeData.categories || [];
            if (categoryIds.length === 0) {
                return;
            }

            const results = await Promise.all(
                categoryIds.map((categoryId) =>
                    getSubcategories(categoryId)
                )
            );

            const merged = results.flat();
            const unique = merged.filter(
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
            console.log("ERROR CONFIRMATION CATEGORIES:", error);
        }
    }

    function handleEditStep(step) {
        setStep(step);
    }

    async function openWhatsAppActivation(store, plan) {
        const message =
            `¡Hola equipo de SKODI! 👋\n\n` +
            `Acabo de registrar mi establecimiento y quiero activar mi cuenta:\n` +
            `• *Negocio:* ${storeData.name.trim()}\n` +
            `• *ID Registro:* #${store.store_id}\n` +
            `• *Plan elegido:* ${plan.name} (${plan.priceLabel})\n\n` +
            `Quedo atento para realizar el pago y activar mi perfil.`;

        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${SKODI_WHATSAPP_NUMBER}?text=${encodedMessage}`;

        try {
            const supported = await Linking.canOpenURL(whatsappUrl);
            if (supported) {
                await Linking.openURL(whatsappUrl);
            } else {
                Alert.alert(
                    "WhatsApp no disponible",
                    `Escríbenos directamente al +${SKODI_WHATSAPP_NUMBER} indicando el ID #${store.store_id}.`
                );
            }
        } catch (err) {
            console.log("Error abriendo WhatsApp:", err);
        } finally {
            navigation.replace("MyStores");
        }
    }

    async function handlePublish() {
        try {
            if (!storeData.name?.trim()) {
                Alert.alert("Información incompleta", "El establecimiento debe tener un nombre.");
                return;
            }
            if (!storeData.city_id) {
                Alert.alert("Información incompleta", "Debes seleccionar una ciudad.");
                return;
            }
            if (!storeData.locality_id) {
                Alert.alert("Información incompleta", "Debes seleccionar una localidad.");
                return;
            }
            if (!storeData.categories || storeData.categories.length === 0) {
                Alert.alert("Categoría", "Selecciona al menos una categoría.");
                return;
            }
            if (!storeData.subcategories || storeData.subcategories.length === 0) {
                Alert.alert("Subcategoría", "Selecciona al menos una subcategoría.");
                return;
            }

            if (publishLock.current) {
                return;
            }

            publishLock.current = true;
            setPublishing(true);
            setPublishStage("Creando establecimiento…");

            const formData = new FormData();

            formData.append("name", storeData.name.trim());
            formData.append("address", storeData.address || "");
            formData.append(
                "address_complement",
                storeData.address_complement?.trim() || ""
            );
            formData.append("city_id", String(storeData.city_id));
            formData.append("locality_id", String(storeData.locality_id));
            formData.append(
                "neighborhood_id",
                storeData.neighborhood_id ? String(storeData.neighborhood_id) : ""
            );

            if (storeData.latitude !== null && storeData.latitude !== undefined) {
                formData.append("latitude", String(storeData.latitude));
            }
            if (storeData.longitude !== null && storeData.longitude !== undefined) {
                formData.append("longitude", String(storeData.longitude));
            }

            formData.append("description", storeData.description || "");
            formData.append("phone", storeData.phone || "");
            formData.append("whatsapp", storeData.whatsapp || "");
            formData.append("email", storeData.email || "");
            formData.append("website", storeData.website || "");
            formData.append("instagram", storeData.instagram || "");

            formData.append("categories", JSON.stringify(storeData.categories || []));
            formData.append("subcategories", JSON.stringify(storeData.subcategories || []));
            formData.append("tags", JSON.stringify(storeData.tags || []));
            formData.append("hours", JSON.stringify(storeData.hours || []));

            if (storeData.coverImage) {
                formData.append("coverImage", {
                    uri: storeData.coverImage,
                    name: "cover.jpg",
                    type: "image/jpeg",
                });
            }

            if (storeData.gallery && storeData.gallery.length > 0) {
                storeData.gallery.forEach((uri, index) => {
                    formData.append("gallery", {
                        uri,
                        name: `gallery-${index}.jpg`,
                        type: "image/jpeg",
                    });
                });
            }

            const response = await fetch(`${API_URL}/stores`, {
                method: "POST",
                body: formData,
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${userToken}`,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "No fue posible crear el establecimiento.");
            }

            let videoFailed = false;

            if (storeData.video && data.store?.store_id) {
                try {
                    setPublishStage("Subiendo video…");
                    await uploadStoreVideo(
                        userToken,
                        data.store.store_id,
                        storeData.video
                    );
                } catch (videoError) {
                    console.log("ERROR SUBIENDO VIDEO:", videoError);
                    videoFailed = true;
                }
            }

            setPublished(true);

            const chosenPlan = PLANS.find((p) => p.id === selectedPlanId) || PLANS[0];

            if (chosenPlan.id === 1) {
                // Flujo Plan Gratis
                Alert.alert(
                    "¡Establecimiento registrado!",
                    videoFailed
                        ? "Tu negocio fue registrado, pero no se pudo subir el video. Nuestro equipo verificará tu cuenta pronto."
                        : "Tu negocio quedó registrado con el Plan Básico. Nuestro equipo lo verificará pronto para que aparezca en el mapa.",
                    [
                        {
                            text: "Ver mis establecimientos",
                            onPress: () => navigation.replace("MyStores"),
                        },
                    ],
                    { cancelable: false }
                );
            } else {
                // Flujo Plan Pago vía WhatsApp
                Alert.alert(
                    "¡Registro guardado! Activa tu plan",
                    `Elegiste el plan ${chosenPlan.name} (${chosenPlan.priceLabel}). Escríbenos por WhatsApp para completar el pago y activar tu perfil de inmediato.`,
                    [
                        {
                            text: "Más tarde",
                            style: "cancel",
                            onPress: () => navigation.replace("MyStores"),
                        },
                        {
                            text: "Activar por WhatsApp",
                            onPress: () => openWhatsAppActivation(data.store, chosenPlan),
                        },
                    ],
                    { cancelable: false }
                );
            }
        } catch (error) {
            console.error("❌ ERROR PUBLICANDO:", error);
            publishLock.current = false;
            Alert.alert(
                "Error",
                error.message || "No fue posible crear el establecimiento."
            );
        } finally {
            setPublishing(false);
            setPublishStage("");
        }
    }

    function formatHours() {
        if (!storeData.hours || storeData.hours.length === 0) {
            return "Sin horarios";
        }
        return storeData.hours
            .filter((day) => day.enabled)
            .map((day) => `${day.day}: ${day.open} - ${day.close}`)
            .join("\n");
    }

    const selectedPlan = PLANS.find((p) => p.id === selectedPlanId) || PLANS[0];

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
        >
            <Text style={styles.sectionTitle}>
                Revisa tu establecimiento
            </Text>

            <Text style={styles.sectionSubtitle}>
                Comprueba que toda la información sea correcta y elige cómo quieres destacar tu negocio en SKODI.
            </Text>

            {/* =========================
                INFORMACIÓN BÁSICA
            ========================= */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Información básica</Text>
                    <TouchableOpacity onPress={() => handleEditStep(1)}>
                        <Text style={styles.editText}>Editar</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.label}>Nombre</Text>
                <Text style={styles.value}>{storeData.name || "Sin nombre"}</Text>

                <Text style={styles.label}>Dirección</Text>
                <Text style={styles.value}>{storeData.address || "Sin dirección"}</Text>

                {storeData.description ? (
                    <>
                        <Text style={styles.label}>Descripción</Text>
                        <Text style={styles.value}>{storeData.description}</Text>
                    </>
                ) : null}
            </View>

            {/* =========================
                CATEGORÍAS
            ========================= */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Categorías</Text>
                    <TouchableOpacity onPress={() => handleEditStep(2)}>
                        <Text style={styles.editText}>Editar</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.label}>Categorías seleccionadas</Text>
                <View style={styles.tagsContainer}>
                    {storeData.categories && storeData.categories.length > 0 ? (
                        storeData.categories.map((categoryId) => {
                            const category = categories.find(
                                (item) => item.category_id === categoryId
                            );
                            return (
                                <View key={categoryId} style={styles.confirmTag}>
                                    <Text style={styles.confirmTagText}>
                                        {category ? category.name : `Categoría ${categoryId}`}
                                    </Text>
                                </View>
                            );
                        })
                    ) : (
                        <Text style={styles.value}>Sin categorías</Text>
                    )}
                </View>

                <Text style={styles.label}>Subcategorías</Text>
                <View style={styles.tagsContainer}>
                    {storeData.subcategories && storeData.subcategories.length > 0 ? (
                        storeData.subcategories.map((subcategoryId) => {
                            const subcategory = subcategories.find(
                                (item) => item.subcategory_id === subcategoryId
                            );
                            return (
                                <View key={subcategoryId} style={styles.confirmTag}>
                                    <Text style={styles.confirmTagText}>
                                        {subcategory
                                            ? subcategory.name
                                            : `Subcategoría ${subcategoryId}`}
                                    </Text>
                                </View>
                            );
                        })
                    ) : (
                        <Text style={styles.value}>Sin subcategorías</Text>
                    )}
                </View>
            </View>

            {/* =========================
                CONTACTO
            ========================= */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Contacto</Text>
                    <TouchableOpacity onPress={() => handleEditStep(3)}>
                        <Text style={styles.editText}>Editar</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.label}>Teléfono</Text>
                <Text style={styles.value}>{storeData.phone || "No especificado"}</Text>

                <Text style={styles.label}>WhatsApp</Text>
                <Text style={styles.value}>{storeData.whatsapp || "No especificado"}</Text>

                <Text style={styles.label}>Correo</Text>
                <Text style={styles.value}>{storeData.email || "No especificado"}</Text>

                <Text style={styles.label}>Sitio web</Text>
                <Text style={styles.value}>{storeData.website || "No especificado"}</Text>

                <Text style={styles.label}>Instagram</Text>
                <Text style={styles.value}>{storeData.instagram || "No especificado"}</Text>
            </View>

            {/* =========================
                HORARIOS
            ========================= */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Horarios</Text>
                    <TouchableOpacity onPress={() => handleEditStep(4)}>
                        <Text style={styles.editText}>Editar</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.hoursText}>{formatHours()}</Text>
            </View>

            {/* =========================
                FOTOS
            ========================= */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Fotos</Text>
                    <TouchableOpacity onPress={() => handleEditStep(5)}>
                        <Text style={styles.editText}>Editar</Text>
                    </TouchableOpacity>
                </View>

                {storeData.coverImage ? (
                    <View>
                        <Text style={styles.photoLabel}>Foto de portada</Text>
                        <Image
                            source={{ uri: storeData.coverImage }}
                            style={styles.coverImage}
                        />
                    </View>
                ) : (
                    <Text style={styles.value}>Sin foto de portada</Text>
                )}

                {storeData.gallery && storeData.gallery.length > 0 ? (
                    <View style={styles.gallerySection}>
                        <Text style={styles.photoLabel}>
                            Galería ({storeData.gallery.length})
                        </Text>
                        <View style={styles.gallery}>
                            {storeData.gallery.map((uri, index) => (
                                <Image
                                    key={`${uri}-${index}`}
                                    source={{ uri: uri }}
                                    style={styles.galleryImage}
                                />
                            ))}
                        </View>
                    </View>
                ) : (
                    <Text style={styles.value}>No hay fotos en la galería.</Text>
                )}
            </View>

            {/* =========================
                UBICACIÓN
            ========================= */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Ubicación</Text>
                    <TouchableOpacity onPress={() => handleEditStep(6)}>
                        <Text style={styles.editText}>Editar</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.label}>Dirección</Text>
                <Text style={styles.value}>{storeData.address || "Sin dirección"}</Text>

                {storeData.address_complement ? (
                    <>
                        <Text style={styles.label}>Complemento / Referencia</Text>
                        <Text style={styles.value}>{storeData.address_complement}</Text>
                    </>
                ) : null}

                <Text style={styles.label}>Ubicación en el mapa</Text>
                <Text style={styles.coordinates}>
                    {storeData.latitude !== null && storeData.longitude !== null
                        ? "Ubicación seleccionada correctamente"
                        : "Sin ubicación"}
                </Text>
            </View>

            {/* =========================
                SELECCIÓN DE PLAN
            ========================= */}
            <Text style={styles.plansHeaderTitle}>Elige tu plan en SKODI</Text>
            <Text style={styles.plansHeaderSubtitle}>
                Selecciona cómo quieres aparecer en el mapa. Si eliges un plan Pro, coordinamos la activación por WhatsApp.
            </Text>

            {PLANS.map((plan) => {
                const isSelected = selectedPlanId === plan.id;
                return (
                    <TouchableOpacity
                        key={plan.id}
                        activeOpacity={0.85}
                        onPress={() => setSelectedPlanId(plan.id)}
                        style={[
                            styles.planCard,
                            isSelected && styles.planCardSelected,
                        ]}
                    >
                        <View style={styles.planTopRow}>
                            <View>
                                <Text style={styles.planName}>{plan.name}</Text>
                                <Text style={styles.planPrice}>{plan.priceLabel}</Text>
                            </View>
                            <View
                                style={[
                                    styles.planBadge,
                                    isSelected && styles.planBadgeSelected,
                                ]}
                            >
                                <Text style={styles.planBadgeText}>{plan.badge}</Text>
                            </View>
                        </View>

                        <View style={styles.planFeatures}>
                            {plan.features.map((feat, idx) => (
                                <Text key={idx} style={styles.planFeatureItem}>
                                    ✓ {feat}
                                </Text>
                            ))}
                        </View>
                    </TouchableOpacity>
                );
            })}

            {/* =========================
                BOTÓN PUBLICAR / ACTIVAR
            ========================= */}
            <TouchableOpacity
                style={[
                    styles.publishButton,
                    selectedPlan.id !== 1 && styles.whatsappPublishButton,
                    (publishing || published) && { opacity: 0.6 },
                ]}
                disabled={publishing || published}
                onPress={handlePublish}
            >
                <Text style={styles.publishButtonText}>
                    {publishing
                        ? publishStage
                        : selectedPlan.id === 1
                            ? "Registrar con Plan Básico"
                            : "Registrar y activar por WhatsApp"}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.backButton}
                disabled={publishing || published}
                onPress={() => setStep(6)}
            >
                <Text style={styles.backButtonText}>Atrás</Text>
            </TouchableOpacity>

            <Text style={styles.bottomText}>
                {selectedPlan.id === 1
                    ? "Tu establecimiento quedará sujeto a verificación por nuestro equipo."
                    : "Se guardará tu registro y se abrirá WhatsApp para activar tu plan al instante."}
            </Text>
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
    tagsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginTop: 4,
    },
    confirmTag: {
        backgroundColor: "#27272A",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
    },
    confirmTagText: {
        color: "#E4E4E7",
        fontSize: 13,
    },
    coordinates: {
        color: "#10B981",
        fontSize: 14,
        fontWeight: "600",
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
    photoLabel: {
        color: "#A1A1AA",
        fontSize: 13,
        fontWeight: "600",
        marginBottom: 8,
    },
    gallerySection: {
        marginTop: 18,
    },
    plansHeaderTitle: {
        color: "#FFFFFF",
        fontSize: 20,
        fontWeight: "700",
        marginTop: 16,
        marginBottom: 6,
    },
    plansHeaderSubtitle: {
        color: "#A1A1AA",
        fontSize: 13,
        lineHeight: 19,
        marginBottom: 16,
    },
    planCard: {
        backgroundColor: "#181818",
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1.5,
        borderColor: "#2A2A2A",
    },
    planCardSelected: {
        borderColor: "#8B5CF6",
        backgroundColor: "#1E1B2E",
    },
    planTopRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 12,
    },
    planName: {
        color: "#FFFFFF",
        fontSize: 17,
        fontWeight: "700",
    },
    planPrice: {
        color: "#A78BFA",
        fontSize: 15,
        fontWeight: "600",
        marginTop: 2,
    },
    planBadge: {
        backgroundColor: "#27272A",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    planBadgeSelected: {
        backgroundColor: "#7C3AED",
    },
    planBadgeText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "700",
    },
    planFeatures: {
        gap: 4,
    },
    planFeatureItem: {
        color: "#D4D4D8",
        fontSize: 13,
        lineHeight: 18,
    },
    publishButton: {
        backgroundColor: "#7C3AED",
        height: 56,
        borderRadius: 14,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 14,
        marginHorizontal: 4,
    },
    whatsappPublishButton: {
        backgroundColor: "#16A34A",
    },
    publishButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    backButton: {
        height: 48,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#3F3F46",
        backgroundColor: "#181818",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 10,
        marginHorizontal: 4,
    },
    backButtonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "600",
    },    

    },
    bottomText: {
        color: "#71717A",
        fontSize: 12,
        textAlign: "center",
        lineHeight: 18,
        marginTop: 14,
        paddingHorizontal: 15,
    },
});