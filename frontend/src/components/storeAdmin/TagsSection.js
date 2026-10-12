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
    getTags,
    getStoreTagIds,
    updateStoreTags,
    getStoreAdmins,
} from "../../services/storesService";

const ACCENT_COLOR = "#7C3AED";

export default function TagsSection({
    storeId,
    userToken,
    currentUserId,
}) {

    const [allTags, setAllTags] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [isOwner, setIsOwner] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadData = useCallback(async () => {

        try {

            setLoading(true);

            const [catalog, assigned, team] = await Promise.all([
                getTags(),
                getStoreTagIds(userToken, storeId),
                getStoreAdmins(userToken, storeId),
            ]);

            setAllTags(catalog);
            setSelectedIds(assigned);

            const me = team.find(
                (member) => member.user_id === currentUserId
            );

            setIsOwner(me?.role === "owner");

        } catch (error) {

            console.log("ERROR LOAD TAGS:", error);

            Alert.alert(
                "Error",
                "No fue posible cargar las características."
            );

        } finally {

            setLoading(false);

        }

    }, [storeId, userToken, currentUserId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    function toggleTag(tag) {

        setSelectedIds((prev) =>
            prev.includes(tag.tag_id)
                ? prev.filter((id) => id !== tag.tag_id)
                : [...prev, tag.tag_id]
        );

    }

    async function handleSave() {

        try {

            setSaving(true);

            await updateStoreTags(
                userToken,
                storeId,
                selectedIds
            );

            Alert.alert(
                "Listo",
                "Las características fueron actualizadas correctamente."
            );

        } catch (error) {

            console.log("ERROR SAVE TAGS:", error);

            Alert.alert(
                "Error",
                error.message ||
                "No fue posible guardar las características."
            );

        } finally {

            setSaving(false);

        }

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

    return (

        <View style={styles.wrapper}>

            <Text style={styles.helper}>
                Selecciona las características que aplican a tu establecimiento.
            </Text>

            <View style={styles.tagsContainer}>

                {allTags.map((tag) => {

                    const selected = selectedIds.includes(tag.tag_id);

                    return (

                        <TouchableOpacity
                            key={tag.tag_id}
                            style={[
                                styles.tagChip,
                                selected && styles.tagChipSelected,
                            ]}
                            disabled={!isOwner}
                            onPress={() => toggleTag(tag)}
                        >

                            <Text
                                style={[
                                    styles.tagChipText,
                                    selected && styles.tagChipTextSelected,
                                ]}
                            >
                                {tag.name}
                            </Text>

                        </TouchableOpacity>

                    );

                })}

            </View>

            {isOwner ? (

                <View style={styles.saveButtonContainer}>

                    <PrimaryButton
                        title={saving ? "Guardando..." : "Guardar características"}
                        onPress={handleSave}
                        disabled={saving}
                    />

                </View>

            ) : (

                <Text style={styles.readOnlyText}>
                    Solo el propietario puede editar las características.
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

    helper: {
        color: "#71717A",
        fontSize: 13,
        marginBottom: 18,
        lineHeight: 18,
    },

    tagsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
    },

    tagChip: {
        backgroundColor: "#181818",
        borderWidth: 1,
        borderColor: "#2B2B2B",
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 9,
    },

    tagChipSelected: {
        backgroundColor: "rgba(124,58,237,0.15)",
        borderColor: ACCENT_COLOR,
    },

    tagChipText: {
        color: "#FFFFFF",
        fontSize: 13,
    },

    tagChipTextSelected: {
        color: ACCENT_COLOR,
        fontWeight: "700",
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