import {
  useState,
  useEffect,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
  Alert,
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";

import * as ImagePicker from "expo-image-picker";

import InputField from "../common/InputField";
import SelectField from "../common/SelectField";
import PrimaryButton from "../common/PrimaryButton";
import EventLocationPicker from "./EventLocationPicker";

import {
  getEventTypes,
  createEvent,
} from "../../services/eventsService";

export default function EventForm({
  storeId,
  userToken,
  onSuccess,
}) {

  const [eventTypes, setEventTypes] = useState([]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [eventTypeId, setEventTypeId] = useState(null);

  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceDays, setRecurrenceDays] = useState([]);

  const [startDate, setStartDate] = useState(new Date());
  const [startTime, setStartTime] = useState("20:00");

  const [hasEndDate, setHasEndDate] = useState(false);
  const [endDate, setEndDate] = useState(new Date());
  const [endTime, setEndTime] = useState("23:00");

  const WEEK_DAYS = [
    { value: 1, label: "Lun" },
    { value: 2, label: "Mar" },
    { value: 3, label: "Mié" },
    { value: 4, label: "Jue" },
    { value: 5, label: "Vie" },
    { value: 6, label: "Sáb" },
    { value: 0, label: "Dom" },
  ];

  function toggleRecurrenceDay(dayValue) {
    setRecurrenceDays((prev) =>
      prev.includes(dayValue)
        ? prev.filter((d) => d !== dayValue)
        : [...prev, dayValue]
    );
  }

  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);

  const [imageUri, setImageUri] = useState(null);

  const [picker, setPicker] = useState(null);

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadEventTypes();
  }, []);

  async function loadEventTypes() {
    try {
      const data = await getEventTypes();

      setEventTypes(data);
    } catch (error) {
      console.log("ERROR LOAD EVENT TYPES:", error);
    }
  }

  function formatDate(date) {

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

  }

  function formatTime(date) {

    const hour = String(date.getHours()).padStart(2, "0");
    const minute = String(date.getMinutes()).padStart(2, "0");

    return `${hour}:${minute}`;

  }

  function timeStringToDate(time) {

    const [hour, minute] = time.split(":").map(Number);

    const date = new Date();

    date.setHours(hour, minute, 0, 0);

    return date;

  }

  function handleDateTimeChange(event, selectedValue) {

    if (Platform.OS === "android") {
      setPicker(null);
    }

    if (!selectedValue || !picker) {
      return;
    }

    if (picker === "start_date") {
      setStartDate(selectedValue);
    } else if (picker === "start_time") {
      setStartTime(formatTime(selectedValue));
    } else if (picker === "end_date") {
      setEndDate(selectedValue);
    } else if (picker === "end_time") {
      setEndTime(formatTime(selectedValue));
    }

    if (Platform.OS === "ios") {
      setPicker(null);
    }

  }

  async function requestPermission() {

    const { status } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {

      Alert.alert(
        "Permiso requerido",
        "Necesitamos acceso a tus fotos para poder seleccionar una imagen."
      );

      return false;
    }

    return true;
  }

  async function handlePickImage() {

    const allowed = await requestPermission();

    if (!allowed) {
      return;
    }

    const result =
      await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [16, 10],
        quality: 0.8,
      });

    if (
      !result.canceled &&
      result.assets &&
      result.assets.length > 0
    ) {

      setImageUri(result.assets[0].uri);

    }

  }

  function handleLocationChange({ latitude: newLat, longitude: newLng, address: newAddress }) {

    setLatitude(newLat);
    setLongitude(newLng);

    if (newAddress && !address.trim()) {
      setAddress(newAddress);
    }

  }

  async function handleSubmit() {

    if (!name.trim()) {
      Alert.alert("Nombre", "El nombre del evento es obligatorio.");
      return;
    }

    if (!eventTypeId) {
      Alert.alert("Tipo de evento", "Selecciona un tipo de evento.");
      return;
    }

    if (isRecurring && recurrenceDays.length === 0) {
      Alert.alert(
        "Días del evento",
        "Selecciona al menos un día de la semana (ej. Viernes)."
      );
      return;
    }

    try {

      setSaving(true);

      const created = await createEvent(
        userToken,
        {
          name: name.trim(),
          description,
          start_date: formatDate(startDate),
          start_time: startTime,
          end_date: !isRecurring && hasEndDate ? formatDate(endDate) : null,
          end_time:
            isRecurring || hasEndDate ? endTime : null,
          recurrence_days: isRecurring ? recurrenceDays : [],
          address,
          latitude,
          longitude,
          event_type_id: eventTypeId,
          store_id: storeId || null,
        },
        imageUri
      );

      Alert.alert(
        "Listo",
        created.event.status === "approved"
          ? "Tu evento fue publicado correctamente."
          : "Tu evento fue creado. Será publicado luego de ser revisado."
      );

      if (onSuccess) {
        onSuccess(created.event);
      }

    } catch (error) {

      console.log("ERROR CREATE EVENT:", error);

      Alert.alert(
        "Error",
        error.message || "No fue posible crear el evento."
      );

    } finally {

      setSaving(false);

    }

  }

  return (

    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >

      <InputField
        label="Nombre del evento"
        placeholder="Nombre del evento"
        value={name}
        onChangeText={setName}
      />

      <InputField
        label="Descripción"
        placeholder="Cuenta de qué se trata"
        multiline
        value={description}
        onChangeText={setDescription}
      />

      <SelectField
        label="Tipo de evento"
        data={eventTypes}
        labelField="name"
        valueField="event_type_id"
        value={eventTypeId}
        placeholder="Selecciona un tipo"
        onChange={(item) => setEventTypeId(item.event_type_id)}
      />

      {/* =========================
          FRECUENCIA DEL EVENTO
      ========================= */}

      <Text style={styles.label}>¿Cuándo ocurre?</Text>

      <View style={styles.modeRow}>
        <TouchableOpacity
          style={[
            styles.modeButton,
            !isRecurring && styles.modeButtonActive,
          ]}
          onPress={() => setIsRecurring(false)}
        >
          <Text
            style={[
              styles.modeButtonText,
              !isRecurring && styles.modeButtonTextActive,
            ]}
          >
            Fecha específica
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.modeButton,
            isRecurring && styles.modeButtonActive,
          ]}
          onPress={() => setIsRecurring(true)}
        >
          <Text
            style={[
              styles.modeButtonText,
              isRecurring && styles.modeButtonTextActive,
            ]}
          >
            Se repite (ej. viernes)
          </Text>
        </TouchableOpacity>
      </View>

      {isRecurring ? (
        <>
          <Text style={styles.helperText}>
            Selecciona los días de la semana en que se realiza:
          </Text>

          <View style={styles.daysRow}>
            {WEEK_DAYS.map((day) => {
              const active = recurrenceDays.includes(day.value);
              return (
                <TouchableOpacity
                  key={day.value}
                  style={[
                    styles.dayChip,
                    active && styles.dayChipActive,
                  ]}
                  onPress={() => toggleRecurrenceDay(day.value)}
                >
                  <Text
                    style={[
                      styles.dayChipText,
                      active && styles.dayChipTextActive,
                    ]}
                  >
                    {day.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.row}>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setPicker("start_time")}
            >
              <Text style={styles.dateLabel}>Hora de inicio</Text>
              <Text style={styles.dateText}>{startTime}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setPicker("end_time")}
            >
              <Text style={styles.dateLabel}>Hora de fin</Text>
              <Text style={styles.dateText}>{endTime}</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <>
          <View style={styles.row}>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setPicker("start_date")}
            >
              <Text style={styles.dateLabel}>Fecha</Text>
              <Text style={styles.dateText}>{formatDate(startDate)}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setPicker("start_time")}
            >
              <Text style={styles.dateLabel}>Hora</Text>
              <Text style={styles.dateText}>{startTime}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.toggleRow}
            onPress={() => setHasEndDate(!hasEndDate)}
          >
            <Text style={styles.toggleText}>
              {hasEndDate ? "✅ Tiene fecha de fin" : "➕ Agregar fecha de fin"}
            </Text>
          </TouchableOpacity>

          {hasEndDate && (
            <View style={styles.row}>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setPicker("end_date")}
              >
                <Text style={styles.dateLabel}>Fecha</Text>
                <Text style={styles.dateText}>{formatDate(endDate)}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setPicker("end_time")}
              >
                <Text style={styles.dateLabel}>Hora</Text>
                <Text style={styles.dateText}>{endTime}</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}

      {picker && (

        <DateTimePicker
          value={
            picker === "start_date" ? startDate :
            picker === "end_date" ? endDate :
            picker === "start_time" ? timeStringToDate(startTime) :
            timeStringToDate(endTime)
          }
          mode={picker.includes("date") ? "date" : "time"}
          is24Hour={true}
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={handleDateTimeChange}
        />

      )}

      <InputField
        label="Dirección (opcional)"
        placeholder="Referencia de la dirección"
        value={address}
        onChangeText={setAddress}
      />

      <EventLocationPicker
        latitude={latitude}
        longitude={longitude}
        onLocationChange={handleLocationChange}
      />

      {/* =========================
          IMAGEN (OPCIONAL)
      ========================= */}

      <Text style={styles.label}>Imagen (opcional)</Text>

      <TouchableOpacity
        style={styles.imageContainer}
        onPress={handlePickImage}
      >

        {imageUri ? (

          <Image
            source={{ uri: imageUri }}
            style={styles.imagePreview}
          />

        ) : (

          <View style={styles.imagePlaceholder}>

            <Text style={styles.imagePlaceholderText}>
              📷 Toca para agregar una imagen
            </Text>

          </View>

        )}

      </TouchableOpacity>

      <View style={styles.submitButtonContainer}>

        <PrimaryButton
          title={saving ? "Creando evento..." : "Crear evento"}
          onPress={handleSubmit}
          disabled={saving}
        />

      </View>

    </ScrollView>

  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1,
  },

  contentContainer: {
    paddingBottom: 60,
  },

  label: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 10,
    marginTop: 6,
  },

  row: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },

  dateButton: {
    flex: 1,
    backgroundColor: "#181818",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#333333",
  },

  dateLabel: {
    color: "#A1A1AA",
    fontSize: 12,
    marginBottom: 4,
  },

  dateText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  toggleRow: {
    marginBottom: 16,
  },

  toggleText: {
    color: "#8B5CF6",
    fontSize: 14,
    fontWeight: "600",
  },

  modeRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },

  modeButton: {
    flex: 1,
    backgroundColor: "#181818",
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#333333",
  },

  modeButtonActive: {
    backgroundColor: "rgba(124, 58, 237, 0.2)",
    borderColor: "#7C3AED",
  },

  modeButtonText: {
    color: "#A1A1AA",
    fontSize: 13,
    fontWeight: "600",
  },

  modeButtonTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  helperText: {
    color: "#A1A1AA",
    fontSize: 12,
    marginBottom: 10,
  },

  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
    marginBottom: 16,
  },

  dayChip: {
    flex: 1,
    backgroundColor: "#181818",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#333333",
  },

  dayChipActive: {
    backgroundColor: "#7C3AED",
    borderColor: "#7C3AED",
  },

  dayChipText: {
    color: "#A1A1AA",
    fontSize: 12,
    fontWeight: "700",
  },

  dayChipTextActive: {
    color: "#FFFFFF",
  },

  imageContainer: {
    height: 160,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 20,
    backgroundColor: "#181818",
    borderWidth: 1,
    borderColor: "#333333",
    borderStyle: "dashed",
  },

  imagePreview: {
    width: "100%",
    height: "100%",
  },

  imagePlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  imagePlaceholderText: {
    color: "#71717A",
    fontSize: 13,
  },

  submitButtonContainer: {
    marginTop: 10,
  },

});