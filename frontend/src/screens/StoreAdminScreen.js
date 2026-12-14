import {
    useContext,
    useEffect,
    useState,
} from "react";

import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    Linking,
} from "react-native";

import {
    AuthContext,
} from "../context/AuthContext";

import InputField from "../components/common/InputField";
import PrimaryButton from "../components/common/PrimaryButton";
import HoursSection from "../components/storeAdmin/HoursSection";
import PhotosSection from "../components/storeAdmin/PhotosSection";
import SocialLinksSection from "../components/storeAdmin/SocialLinksSection";
import TeamSection from "../components/storeAdmin/TeamSection";
import EventsSection from "../components/storeAdmin/EventsSection";
import ReadOnlyNotice from "../components/storeAdmin/ReadOnlyNotice";
import TagsSection from "../components/storeAdmin/TagsSection";
import CategoriesSection from "../components/storeAdmin/CategoriesSection";

import {
    getStoreById,
    updateStoreBasicInfo,
    getStoreAdmins,
    getStorePayments,
} from "../services/storesService";

const ACCENT_COLOR = "#7C3AED";
// ⚠️ MISMO NÚMERO DE WHATSAPP DE VENTAS SKODI
const SKODI_WHATSAPP_NUMBER = "573232235227";

const SECTIONS = [
    { key: "info", label: "Información" },
    { key: "categories", label: "Categorías" },
    { key: "stats", label: "Estadísticas" },
    { key: "billing", label: "Suscripción" },
    { key: "hours", label: "Horarios" },
    { key: "photos", label: "Fotos" },
    { key: "social", label: "Redes" },
    { key: "tags", label: "Características" },
    { key: "team", label: "Equipo" },
    { key: "events", label: "Eventos" },
];

export default function StoreAdminScreen({ route }) {

    const { store_id } = route.params;

    const { userToken, user } = useContext(AuthContext);

    const [activeSection, setActiveSection] = useState("info");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [store, setStore] = useState(null);
    const [payments, setPayments] = useState([]);

    const [isOwner, setIsOwner] = useState(false);
    const [roleLoading, setRoleLoading] = useState(true);

    const [form, setForm] = useState({
        name: "",
        address: "",
        address_complement: "",
        description: "",
        phone: "",
        whatsapp: "",
        email: "",
        website: "",
    });

    useEffect(() => {
        loadStore();
        loadPayments();
    }, []);

    async function loadPayments() {
        try {
            const list = await getStorePayments(userToken, store_id);
            setPayments(Array.isArray(list) ? list : []);
        } catch (err) {
            console.log("ERROR LOAD PAYMENTS:", err);
        }
    }

    function getExpirationInfo() {
        if (!store || Number(store.plan_id) <= 1 || !store.plan_expires_at) {
            return null;
        }
        const expires = new Date(store.plan_expires_at);
        const now = new Date();
        const diffDays = Math.ceil((expires - now) / (1000 * 60 * 60 * 24));

        return {
            diffDays,
            isExpired: diffDays <= 0,
            isExpiringSoon: diffDays > 0 && diffDays <= 5,
            formattedDate: expires.toLocaleDateString("es-CO", {
                year: "numeric",
                month: "short",
                day: "numeric",
            }),
        };
    }

    async function openRenewalWhatsApp(planName, priceLabel) {
        const message =
            `¡Hola equipo de SKODI! 👋\n\n` +
            `Quiero renovar / cambiar el plan de mi establecimiento:\n` +
            `• *Negocio:* ${store?.name}\n` +
            `• *ID Registro:* #${store_id}\n` +
            `• *Plan solicitado:* ${planName} (${priceLabel})\n\n` +
            `Quedo atento para realizar el pago.`;

        const url = `https://wa.me/${SKODI_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
        try {
            await Linking.openURL(url);
        } catch (e) {
            Alert.alert("WhatsApp", `Escríbenos al +${SKODI_WHATSAPP_NUMBER}`);
        }
    }

    function handleRenewPress() {
        Alert.alert(
            `Suscripción · ${store?.name}`,
            "Selecciona el plan que deseas activar por 30 días:",
            [
                {
                    text: "SKODI Pro ($10.000/mes)",
                    onPress: () =>
                        openRenewalWhatsApp("SKODI Pro", "$10.000 / mes"),
                },
                {
                    text: "★ Pro + Destacado ($20.000/mes)",
                    onPress: () =>
                        openRenewalWhatsApp(
                            "SKODI Pro + Destacado",
                            "$20.000 / mes"
                        ),
                },
                { text: "Cancelar", style: "cancel" },
            ]
        );
    }

    useEffect(() => {
        loadRole();
    }, [store_id, userToken]);

    async function loadRole() {

        try {

            const team = await getStoreAdmins(
                userToken,
                store_id
            );

            const me = team.find(
                (member) => member.user_id === user?.user_id
            );

            setIsOwner(me?.role === "owner");

        } catch (error) {

            console.log("ERROR LOAD ROLE:", error);

            setIsOwner(false);

        } finally {

            setRoleLoading(false);

        }

    }

    async function loadStore() {
        try {
            setLoading(true);

            const storeData = await getStoreById(store_id, true);

            setStore(storeData);

            setForm({
                name: storeData.name || "",
                address: storeData.address || "",
                address_complement: storeData.address_complement || "",
                description: storeData.description || "",
                phone: storeData.contact?.phone || storeData.phone || "",
                whatsapp: storeData.contact?.whatsapp || storeData.whatsapp || "",
                email: storeData.contact?.email || storeData.email || "",
                website: storeData.contact?.website || storeData.website || "",
            });

        } catch (error) {
            console.log("ERROR LOAD STORE:", error);

            Alert.alert(
                "Error",
                "No fue posible cargar el establecimiento."
            );

        } finally {
            setLoading(false);
        }
    }

    function updateForm(values) {
        setForm((prev) => ({
            ...prev,
            ...values,
        }));
    }

    async function handleSave() {

        if (!form.name.trim()) {
            Alert.alert(
                "Nombre",
                "El nombre del establecimiento es obligatorio."
            );
            return;
        }

        try {
            setSaving(true);

            await updateStoreBasicInfo(
                userToken,
                store_id,
                form
            );

            Alert.alert(
                "Listo",
                "La información fue actualizada correctamente."
            );

        } catch (error) {
            console.log("ERROR SAVE STORE:", error);

            Alert.alert(
                "Error",
                error.message ||
                "No fue posible guardar los cambios."
            );

        } finally {
            setSaving(false);
        }

    }

    if (loading || roleLoading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator
                    size="large"
                    color={ACCENT_COLOR}
                />
            </View>
        );
    }

    return (
        <View style={styles.container}>

            {/* =========================
          TABS DE SECCIÓN
      ========================= */}

            {store && (

                <View
                    style={[
                        styles.verificationBanner,
                        store.is_verified
                            ? styles.verificationBannerOk
                            : styles.verificationBannerPending,
                    ]}
                >

                    <Text
                        style={[
                            styles.verificationTitle,
                            store.is_verified
                                ? styles.verificationTitleOk
                                : styles.verificationTitlePending,
                        ]}
                    >
                        {store.is_verified
                            ? "✓ Establecimiento verificado"
                            : "Establecimiento sin verificar"}
                    </Text>

                    <Text style={styles.verificationText}>
                        {store.is_verified
                            ? "Los eventos que publiques en este establecimiento se publican directamente."
                            : "Los eventos de este establecimiento pasan por una revisión antes de publicarse."}
                    </Text>

                </View>

            )}

            {(() => {
                const exp = getExpirationInfo();
                if (!exp || (!exp.isExpired && !exp.isExpiringSoon)) return null;

                return (
                    <TouchableOpacity
                        style={[
                            styles.expirationAlert,
                            exp.isExpired && styles.expirationAlertDanger,
                        ]}
                        activeOpacity={0.85}
                        onPress={isOwner ? handleRenewPress : undefined}
                    >
                        <Text
                            style={[
                                styles.expirationAlertTitle,
                                exp.isExpired && { color: "#EF4444" },
                            ]}
                        >
                            {exp.isExpired
                                ? "⚠️ Tu plan Pro ha vencido"
                                : `⏳ Tu plan vence en ${exp.diffDays} día${exp.diffDays === 1 ? "" : "s"} (${exp.formattedDate})`}
                        </Text>
                        <Text style={styles.expirationAlertText}>
                            {isOwner
                                ? "Toca aquí para renovar ahora por WhatsApp y mantener tu visibilidad."
                                : "Avisa al propietario para renovar la suscripción del negocio."}
                        </Text>
                    </TouchableOpacity>
                );
            })()}

            <View style={styles.tabsContainer}>

                {SECTIONS.map((section) => {

                    const isActive = section.key === activeSection;

                    const isEnabled = true;

                    return (
                        <TouchableOpacity
                            key={section.key}
                            style={[
                                styles.tab,
                                isActive && styles.tabActive,
                            ]}
                            disabled={!isEnabled}
                            onPress={() => setActiveSection(section.key)}
                        >

                            <Text
                                style={[
                                    styles.tabText,
                                    isActive && styles.tabTextActive,
                                    !isEnabled && styles.tabTextDisabled,
                                ]}
                            >
                                {section.label}
                                {!isEnabled ? " (pronto)" : ""}
                            </Text>

                        </TouchableOpacity>
                    );

                })}

            </View>

            {/* =========================
          CONTENIDO
      ========================= */}

            {activeSection === "info" && (

                <ScrollView
                    style={styles.content}
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}
                >

                    <InputField
                        label="Nombre"
                        placeholder="Nombre del establecimiento"
                        value={form.name}
                        onChangeText={(text) => updateForm({ name: text })}
                    />

                    <InputField
                        label="Dirección"
                        placeholder="Dirección"
                        value={form.address}
                        onChangeText={(text) => updateForm({ address: text })}
                    />

                    <InputField
                        label="Complemento / Punto de referencia"
                        placeholder="Ej: Zona G, Zona T, C.C. Mercurio Local 105, frente al parque..."
                        value={form.address_complement}
                        onChangeText={(text) =>
                            updateForm({ address_complement: text })
                        }
                    />

                    <InputField
                        label="Descripción"
                        placeholder="Describe tu establecimiento"
                        multiline
                        value={form.description}
                        onChangeText={(text) => updateForm({ description: text })}
                    />

                    <InputField
                        label="Teléfono"
                        placeholder="Teléfono"
                        value={form.phone}
                        onChangeText={(text) => updateForm({ phone: text })}
                    />

                    <InputField
                        label="WhatsApp"
                        placeholder="WhatsApp"
                        value={form.whatsapp}
                        onChangeText={(text) => updateForm({ whatsapp: text })}
                    />

                    <InputField
                        label="Correo"
                        placeholder="Correo de contacto"
                        value={form.email}
                        onChangeText={(text) => updateForm({ email: text })}
                    />

                    <InputField
                        label="Sitio web"
                        placeholder="Sitio web"
                        value={form.website}
                        onChangeText={(text) => updateForm({ website: text })}
                    />

                    {isOwner ? (

                        <PrimaryButton
                            title={saving ? "Guardando..." : "Guardar cambios"}
                            onPress={handleSave}
                            disabled={saving}
                        />

                    ) : (

                        <ReadOnlyNotice />

                    )}

                </ScrollView>

            )}

            {activeSection === "stats" && (
                <ScrollView
                    style={styles.content}
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}
                >
                    <Text style={styles.statsTitle}>
                        Rendimiento de tu negocio
                    </Text>
                    <Text style={styles.statsSubtitle}>
                        Métricas acumuladas de interacción con los usuarios de SKODI.
                    </Text>

                    <View style={styles.statsGrid}>
                        <View style={styles.statCard}>
                            <Text style={styles.statNumber}>
                                {store?.views_count ?? 0}
                            </Text>
                            <Text style={styles.statLabel}>
                                Vistas del perfil
                            </Text>
                        </View>

                        <View style={styles.statCard}>
                            <Text style={[styles.statNumber, { color: "#22C55E" }]}>
                                {store?.whatsapp_clicks ?? 0}
                            </Text>
                            <Text style={styles.statLabel}>
                                Clics a WhatsApp
                            </Text>
                        </View>

                        <View style={styles.statCard}>
                            <Text style={[styles.statNumber, { color: "#FBBF24" }]}>
                                {store?.average_rating ? `★ ${store.average_rating}` : "—"}
                            </Text>
                            <Text style={styles.statLabel}>
                                Calificación ({store?.total_ratings ?? 0})
                            </Text>
                        </View>

                        <View style={styles.statCard}>
                            <Text style={[styles.statNumber, { color: "#EC4899" }]}>
                                {store?.favorites_count ?? 0}
                            </Text>
                            <Text style={styles.statLabel}>
                                En favoritos
                            </Text>
                        </View>
                    </View>

                    <View style={styles.statTipCard}>
                        <Text style={styles.statTipTitle}>
                            💡 Consejo para aumentar tus visitas
                        </Text>
                        <Text style={styles.statTipText}>
                            Los negocios con video promocional y pin dorado en el mapa reciben hasta 3 veces más clics a WhatsApp.
                        </Text>
                    </View>
                </ScrollView>
            )}

            {activeSection === "billing" && (
                <ScrollView
                    style={styles.content}
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.planBox}>
                        <Text style={styles.planBoxLabel}>PLAN ACTUAL</Text>
                        <Text style={styles.planBoxName}>
                            {Number(store?.plan_id) === 3 ? "★ " : ""}
                            {store?.plan_name || "Básico (Gratis)"}
                        </Text>

                        {(() => {
                            const exp = getExpirationInfo();
                            if (!exp) {
                                return (
                                    <Text style={styles.planBoxSub}>
                                        Sin fecha de vencimiento · Funciones básicas activas
                                    </Text>
                                );
                            }
                            return (
                                <Text
                                    style={[
                                        styles.planBoxSub,
                                        exp.isExpired && { color: "#EF4444" },
                                    ]}
                                >
                                    {exp.isExpired
                                        ? `Venció el ${exp.formattedDate}`
                                        : `Activo hasta el ${exp.formattedDate} (${exp.diffDays} días restantes)`}
                                </Text>
                            );
                        })()}

                        {isOwner && (
                            <TouchableOpacity
                                style={styles.renewBtn}
                                activeOpacity={0.85}
                                onPress={handleRenewPress}
                            >
                                <Text style={styles.renewBtnText}>
                                    {Number(store?.plan_id) > 1
                                        ? "Renovar o cambiar plan"
                                        : "Subir a SKODI Pro"}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <Text style={[styles.statsTitle, { marginTop: 22 }]}>
                        Historial de pagos
                    </Text>
                    <Text style={styles.statsSubtitle}>
                        Comprobantes registrados para este establecimiento.
                    </Text>

                    {payments.length === 0 ? (
                        <View style={styles.emptyPaymentsBox}>
                            <Text style={styles.emptyPaymentsText}>
                                Aún no hay pagos registrados para este negocio.
                            </Text>
                        </View>
                    ) : (
                        payments.map((pay) => (
                            <View key={String(pay.payment_id)} style={styles.paymentCard}>
                                <View style={styles.paymentRowTop}>
                                    <Text style={styles.paymentPlanName}>
                                        {pay.plan_name}
                                    </Text>
                                    <Text style={styles.paymentAmount}>
                                        ${Number(pay.amount).toLocaleString("es-CO")}
                                    </Text>
                                </View>

                                <Text style={styles.paymentMeta}>
                                    {new Date(pay.created_at).toLocaleDateString("es-CO", {
                                        year: "numeric",
                                        month: "short",
                                        day: "numeric",
                                    })}
                                    {pay.transaction_ref ? ` · Ref: ${pay.transaction_ref}` : ""}
                                </Text>

                                <View style={styles.paymentStatusBadge}>
                                    <Text style={styles.paymentStatusText}>
                                        ✓ {pay.status === "approved" ? "Aprobado" : pay.status}
                                    </Text>
                                </View>
                            </View>
                        ))
                    )}
                </ScrollView>
            )}

            {activeSection === "hours" && (

                <ScrollView
                    style={styles.content}
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}
                >

                    <HoursSection
                        storeId={store_id}
                        userToken={userToken}
                        initialHours={store?.hours}
                        isOwner={isOwner}
                    />

                </ScrollView>

            )}

            {activeSection === "photos" && (

                <ScrollView
                    style={styles.content}
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}
                >

                    <PhotosSection
                        storeId={store_id}
                        userToken={userToken}
                        images={store?.images}
                        videoUrl={store?.video_url}
                        onChanged={loadStore}
                        isOwner={isOwner}
                    />

                </ScrollView>

            )}

            {activeSection === "social" && (

                <ScrollView
                    style={styles.content}
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}
                >

                    <SocialLinksSection
                        storeId={store_id}
                        userToken={userToken}
                        initialSocialLinks={store?.social_links}
                        isOwner={isOwner}
                    />

                </ScrollView>

            )}

            {activeSection === "team" && (

                <ScrollView
                    style={styles.content}
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}
                >

                    <TeamSection
                        storeId={store_id}
                        userToken={userToken}
                        currentUserId={user?.user_id}
                    />

                </ScrollView>

            )}

            {activeSection === "events" && (

                <ScrollView
                    style={styles.content}
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}
                >

                    <EventsSection
                        storeId={store_id}
                        userToken={userToken}
                    />

                </ScrollView>

            )}

            {activeSection === "categories" && (

                <ScrollView
                    style={styles.content}
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}
                >

                    <CategoriesSection
                        storeId={store_id}
                        userToken={userToken}
                        isOwner={isOwner}
                        onSaved={loadStore}
                    />

                </ScrollView>

            )}

            {activeSection === "tags" && (

                <ScrollView
                    style={styles.content}
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}
                >

                    <TagsSection
                        storeId={store_id}
                        userToken={userToken}
                        isOwner={isOwner}
                    />

                </ScrollView>

            )}

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0D0D0D",
    },

    centerContainer: {
        flex: 1,
        backgroundColor: "#0D0D0D",
        justifyContent: "center",
        alignItems: "center",
    },

    verificationBanner: {
        marginHorizontal: 16,
        marginTop: 14,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
    },

    verificationBannerOk: {
        backgroundColor: "rgba(34,197,94,0.08)",
        borderColor: "rgba(34,197,94,0.4)",
    },

    verificationBannerPending: {
        backgroundColor: "rgba(245,158,11,0.08)",
        borderColor: "rgba(245,158,11,0.4)",
    },

    verificationTitle: {
        fontSize: 13,
        fontWeight: "700",
    },

    verificationTitleOk: {
        color: "#22C55E",
    },

    verificationTitlePending: {
        color: "#F59E0B",
    },

    verificationText: {
        color: "#A1A1AA",
        fontSize: 12,
        marginTop: 4,
        lineHeight: 17,
    },

    tabsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 10,
        gap: 8,
    },

    tab: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: "#171717",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.06)",
    },

    tabActive: {
        backgroundColor: "rgba(124,58,237,0.15)",
        borderColor: ACCENT_COLOR,
    },

    tabText: {
        color: "#A1A1AA",
        fontSize: 12,
        fontWeight: "600",
    },

    tabTextActive: {
        color: ACCENT_COLOR,
    },

    tabTextDisabled: {
        color: "#444444",
    },

    content: {
        flex: 1,
    },

    contentContainer: {
        padding: 20,
        paddingBottom: 60,
    },

    statsTitle: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 4,
    },

    statsSubtitle: {
        color: "#A1A1AA",
        fontSize: 13,
        lineHeight: 18,
        marginBottom: 20,
    },

    statsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
    },

    statCard: {
        width: "48%",
        backgroundColor: "#171717",
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.07)",
    },

    statNumber: {
        color: "#8B5CF6",
        fontSize: 28,
        fontWeight: "800",
        marginBottom: 6,
    },

    statLabel: {
        color: "#A1A1AA",
        fontSize: 13,
        fontWeight: "600",
    },

    statTipCard: {
        marginTop: 18,
        backgroundColor: "rgba(124,58,237,0.12)",
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: "rgba(124,58,237,0.3)",
    },

    statTipTitle: {
        color: "#C4B5FD",
        fontSize: 14,
        fontWeight: "700",
        marginBottom: 4,
    },

    statTipText: {
        color: "#D4D4D8",
        fontSize: 13,
        lineHeight: 18,
    },

    expirationAlert: {
        marginHorizontal: 16,
        marginTop: 10,
        padding: 12,
        borderRadius: 12,
        backgroundColor: "rgba(245,158,11,0.12)",
        borderWidth: 1,
        borderColor: "rgba(245,158,11,0.45)",
    },

    expirationAlertDanger: {
        backgroundColor: "rgba(239,68,68,0.12)",
        borderColor: "rgba(239,68,68,0.45)",
    },

    expirationAlertTitle: {
        color: "#FBBF24",
        fontSize: 13,
        fontWeight: "700",
    },

    expirationAlertText: {
        color: "#D4D4D8",
        fontSize: 12,
        marginTop: 3,
    },

    planBox: {
        backgroundColor: "#171717",
        borderRadius: 16,
        padding: 18,
        borderWidth: 1,
        borderColor: "rgba(245,158,11,0.35)",
    },

    planBoxLabel: {
        color: "#FBBF24",
        fontSize: 11,
        fontWeight: "800",
        letterSpacing: 1,
    },

    planBoxName: {
        color: "#FFFFFF",
        fontSize: 22,
        fontWeight: "800",
        marginTop: 4,
    },

    planBoxSub: {
        color: "#A1A1AA",
        fontSize: 13,
        marginTop: 6,
    },

    renewBtn: {
        marginTop: 14,
        backgroundColor: "#F59E0B",
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: "center",
    },

    renewBtnText: {
        color: "#18181B",
        fontSize: 14,
        fontWeight: "800",
    },

    emptyPaymentsBox: {
        backgroundColor: "#171717",
        borderRadius: 14,
        padding: 18,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.06)",
    },

    emptyPaymentsText: {
        color: "#71717A",
        fontSize: 13,
        textAlign: "center",
    },

    paymentCard: {
        backgroundColor: "#171717",
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.06)",
    },

    paymentRowTop: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    paymentPlanName: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
    },

    paymentAmount: {
        color: "#22C55E",
        fontSize: 15,
        fontWeight: "800",
    },

    paymentMeta: {
        color: "#A1A1AA",
        fontSize: 12,
        marginTop: 4,
    },

    paymentStatusBadge: {
        alignSelf: "flex-start",
        marginTop: 8,
        backgroundColor: "rgba(34,197,94,0.12)",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },

    paymentStatusText: {
        color: "#22C55E",
        fontSize: 11,
        fontWeight: "700",
    },

});