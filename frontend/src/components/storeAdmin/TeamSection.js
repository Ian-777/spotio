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
  Alert,
  ActivityIndicator,
} from "react-native";

import InputField from "../common/InputField";
import PrimaryButton from "../common/PrimaryButton";

import {
  getStoreAdmins,
  addStoreAdmin,
  updateStoreAdminRole,
  removeStoreAdmin,
} from "../../services/storesService";

const ACCENT_COLOR = "#7C3AED";

const ROLE_LABELS = {
  owner: "Propietario",
  manager: "Administrador",
  editor: "Editor",
};

export default function TeamSection({
  storeId,
  userToken,
  currentUserId,
}) {

  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("editor");

  const loadAdmins = useCallback(async () => {

    try {

      setLoading(true);

      const data = await getStoreAdmins(
        userToken,
        storeId
      );

      setAdmins(data);

    } catch (error) {

      console.log("ERROR LOAD ADMINS:", error);

      Alert.alert(
        "Error",
        "No fue posible cargar el equipo."
      );

    } finally {

      setLoading(false);

    }

  }, [storeId, userToken]);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const currentUserEntry = admins.find(
    (admin) => admin.user_id === currentUserId
  );

  const isOwner = currentUserEntry?.role === "owner";

  async function handleAdd() {

    if (!email.trim()) {
      Alert.alert(
        "Correo",
        "Escribe el correo del usuario a agregar."
      );
      return;
    }

    try {

      setSaving(true);

      await addStoreAdmin(
        userToken,
        storeId,
        email.trim(),
        role
      );

      setEmail("");
      setRole("editor");

      await loadAdmins();

    } catch (error) {

      console.log("ERROR ADD ADMIN:", error);

      Alert.alert(
        "Error",
        error.message ||
          "No fue posible agregar al administrador."
      );

    } finally {

      setSaving(false);

    }

  }

  async function handleChangeRole(admin, newRole) {

    try {

      setSaving(true);

      await updateStoreAdminRole(
        userToken,
        storeId,
        admin.user_id,
        newRole
      );

      await loadAdmins();

    } catch (error) {

      console.log("ERROR UPDATE ROLE:", error);

      Alert.alert(
        "Error",
        error.message ||
          "No fue posible actualizar el rol."
      );

    } finally {

      setSaving(false);

    }

  }

  function handleRemove(admin) {

    Alert.alert(
      "Quitar administrador",
      `¿Seguro que deseas quitar a ${admin.name} de este establecimiento?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Quitar",
          style: "destructive",
          onPress: () => removeAdmin(admin),
        },
      ]
    );

  }

  async function removeAdmin(admin) {

    try {

      setSaving(true);

      await removeStoreAdmin(
        userToken,
        storeId,
        admin.user_id
      );

      await loadAdmins();

    } catch (error) {

      console.log("ERROR REMOVE ADMIN:", error);

      Alert.alert(
        "Error",
        error.message ||
          "No fue posible quitar al administrador."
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

      {admins.map((admin) => (

        <View
          key={admin.user_id}
          style={styles.adminCard}
        >

          <View style={styles.adminInfo}>

            <Text style={styles.adminName}>
              {admin.name}
            </Text>

            <Text style={styles.adminEmail}>
              {admin.email}
            </Text>

          </View>

          {isOwner && admin.role !== "owner" ? (

            <View style={styles.adminActions}>

              <TouchableOpacity
                style={[
                  styles.roleButton,
                  admin.role === "manager" && styles.roleButtonActive,
                ]}
                disabled={saving}
                onPress={() =>
                  handleChangeRole(admin, "manager")
                }
              >

                <Text
                  style={[
                    styles.roleButtonText,
                    admin.role === "manager" && styles.roleButtonTextActive,
                  ]}
                >
                  Admin
                </Text>

              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.roleButton,
                  admin.role === "editor" && styles.roleButtonActive,
                ]}
                disabled={saving}
                onPress={() =>
                  handleChangeRole(admin, "editor")
                }
              >

                <Text
                  style={[
                    styles.roleButtonText,
                    admin.role === "editor" && styles.roleButtonTextActive,
                  ]}
                >
                  Editor
                </Text>

              </TouchableOpacity>

              <TouchableOpacity
                style={styles.removeButton}
                disabled={saving}
                onPress={() => handleRemove(admin)}
              >

                <Text style={styles.removeButtonText}>✕</Text>

              </TouchableOpacity>

            </View>

          ) : (

            <View style={styles.roleBadge}>

              <Text style={styles.roleBadgeText}>
                {ROLE_LABELS[admin.role] || admin.role}
              </Text>

            </View>

          )}

        </View>

      ))}

      {isOwner && (

        <View style={styles.addSection}>

          <Text style={styles.label}>
            Agregar administrador
          </Text>

          <Text style={styles.helper}>
            El usuario debe tener una cuenta registrada en Spotio.
          </Text>

          <InputField
            label="Correo"
            placeholder="correo@ejemplo.com"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />

          <View style={styles.rolePickerContainer}>

            <TouchableOpacity
              style={[
                styles.rolePickerButton,
                role === "manager" && styles.rolePickerButtonActive,
              ]}
              onPress={() => setRole("manager")}
            >

              <Text
                style={[
                  styles.rolePickerText,
                  role === "manager" && styles.rolePickerTextActive,
                ]}
              >
                Administrador
              </Text>

            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.rolePickerButton,
                role === "editor" && styles.rolePickerButtonActive,
              ]}
              onPress={() => setRole("editor")}
            >

              <Text
                style={[
                  styles.rolePickerText,
                  role === "editor" && styles.rolePickerTextActive,
                ]}
              >
                Editor
              </Text>

            </TouchableOpacity>

          </View>

          <PrimaryButton
            title={saving ? "Guardando..." : "Agregar"}
            onPress={handleAdd}
            disabled={saving}
          />

        </View>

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

  adminCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#181818",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },

  adminInfo: {
    flex: 1,
  },

  adminName: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  adminEmail: {
    color: "#71717A",
    fontSize: 12,
    marginTop: 2,
  },

  adminActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  roleButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#222222",
    borderWidth: 1,
    borderColor: "#333333",
  },

  roleButtonActive: {
    backgroundColor: "rgba(124,58,237,0.15)",
    borderColor: ACCENT_COLOR,
  },

  roleButtonText: {
    color: "#A1A1AA",
    fontSize: 11,
    fontWeight: "700",
  },

  roleButtonTextActive: {
    color: ACCENT_COLOR,
  },

  removeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(239,68,68,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },

  removeButtonText: {
    color: "#EF4444",
    fontSize: 14,
    fontWeight: "700",
  },

  roleBadge: {
    backgroundColor: "rgba(124,58,237,0.15)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  roleBadgeText: {
    color: ACCENT_COLOR,
    fontSize: 12,
    fontWeight: "700",
  },

  addSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#2A2A2A",
  },

  label: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },

  helper: {
    color: "#71717A",
    fontSize: 13,
    marginTop: 5,
    marginBottom: 14,
  },

  rolePickerContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },

  rolePickerButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#181818",
    borderWidth: 1,
    borderColor: "#333333",
    alignItems: "center",
  },

  rolePickerButtonActive: {
    backgroundColor: "rgba(124,58,237,0.15)",
    borderColor: ACCENT_COLOR,
  },

  rolePickerText: {
    color: "#A1A1AA",
    fontSize: 13,
    fontWeight: "700",
  },

  rolePickerTextActive: {
    color: ACCENT_COLOR,
  },

});