import {
  useState,
  useEffect,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";

import PrimaryButton from "../common/PrimaryButton";
import ReadOnlyNotice from "./ReadOnlyNotice";

import {
  updateStoreHours,
} from "../../services/storesService";

const DAYS = [
  { id: 1, name: "Lunes" },
  { id: 2, name: "Martes" },
  { id: 3, name: "Miércoles" },
  { id: 4, name: "Jueves" },
  { id: 5, name: "Viernes" },
  { id: 6, name: "Sábado" },
  { id: 7, name: "Domingo" },
];

function buildHoursFromStore(storeHours) {

  return DAYS.map((day) => {

    const existing = (storeHours || []).find(
      (item) => item.day_of_week === day.id
    );

    return {
      day_id: day.id,
      day: day.name,
      enabled: existing ? !existing.is_closed : false,
      open: existing?.open_time
        ? existing.open_time.slice(0, 5)
        : "08:00",
      close: existing?.close_time
        ? existing.close_time.slice(0, 5)
        : "18:00",
    };

  });

}

export default function HoursSection({
  storeId,
  userToken,
  initialHours,
  isOwner,
}) {

  const [hours, setHours] = useState(
    buildHoursFromStore(initialHours)
  );

  const [picker, setPicker] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setHours(
      buildHoursFromStore(initialHours)
    );
  }, [initialHours]);

  function updateDay(dayId, values) {

    setHours((prev) =>
      prev.map((day) =>
        day.day_id === dayId
          ? { ...day, ...values }
          : day
      )
    );

  }

  function timeToDate(time) {

    const [hour, minute] =
      time.split(":").map(Number);

    const date = new Date();

    date.setHours(hour, minute, 0, 0);

    return date;
  }

  function formatTime(date) {

    const hour = String(date.getHours()).padStart(2, "0");
    const minute = String(date.getMinutes()).padStart(2, "0");

    return `${hour}:${minute}`;

  }

  function handleTimeChange(event, selectedDate) {

    if (Platform.OS === "android") {
      setPicker(null);
    }

    if (!selectedDate || !picker) {
      return;
    }

    updateDay(picker.dayId, {
      [picker.type]: formatTime(selectedDate),
    });

    if (Platform.OS === "ios") {
      setPicker(null);
    }

  }

  async function handleSave() {

    try {
      setSaving(true);

      await updateStoreHours(
        userToken,
        storeId,
        hours
      );

      Alert.alert(
        "Listo",
        "Los horarios fueron actualizados correctamente."
      );

    } catch (error) {
      console.log("ERROR SAVE HOURS:", error);

      Alert.alert(
        "Error",
        error.message ||
        "No fue posible guardar los horarios."
      );

    } finally {
      setSaving(false);
    }

  }

  return (

    <View
      style={styles.wrapper}
      pointerEvents={isOwner ? "auto" : "none"}
    >

      {hours.map((day) => (

        <View
          key={day.day_id}
          style={styles.dayCard}
        >

          <View style={styles.dayHeader}>

            <Text style={styles.dayName}>
              {day.day}
            </Text>

            <TouchableOpacity
              style={[
                styles.toggle,
                day.enabled && styles.toggleActive,
              ]}
              onPress={() =>
                updateDay(day.day_id, {
                  enabled: !day.enabled,
                })
              }
            >

              <View
                style={[
                  styles.toggleCircle,
                  day.enabled && styles.toggleCircleActive,
                ]}
              />

            </TouchableOpacity>

          </View>

          {day.enabled && (

            <View style={styles.hoursContainer}>

              <TouchableOpacity
                style={styles.timeButton}
                onPress={() =>
                  setPicker({
                    dayId: day.day_id,
                    type: "open",
                  })
                }
              >

                <Text style={styles.timeLabel}>Apertura</Text>
                <Text style={styles.timeText}>{day.open}</Text>

              </TouchableOpacity>

              <Text style={styles.separator}>→</Text>

              <TouchableOpacity
                style={styles.timeButton}
                onPress={() =>
                  setPicker({
                    dayId: day.day_id,
                    type: "close",
                  })
                }
              >

                <Text style={styles.timeLabel}>Cierre</Text>
                <Text style={styles.timeText}>{day.close}</Text>

              </TouchableOpacity>

            </View>

          )}

        </View>

      ))}

      {picker && (

        <DateTimePicker
          value={timeToDate(
            hours.find(
              (day) => day.day_id === picker.dayId
            )?.[picker.type] || "08:00"
          )}
          mode="time"
          is24Hour={true}
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={handleTimeChange}
        />

      )}

      {isOwner ? (

        <View style={styles.saveButtonContainer}>

          <PrimaryButton
            title={saving ? "Guardando..." : "Guardar horarios"}
            onPress={handleSave}
            disabled={saving}
          />

        </View>

      ) : (

        <ReadOnlyNotice />

      )}

    </View>

  );

}

const styles = StyleSheet.create({

  wrapper: {
    paddingBottom: 20,
  },

  dayCard: {
    backgroundColor: "#181818",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },

  dayHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  dayName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  toggle: {
    width: 48,
    height: 28,
    borderRadius: 20,
    backgroundColor: "#3A3A3A",
    padding: 3,
    justifyContent: "center",
  },

  toggleActive: {
    backgroundColor: "#7C3AED",
  },

  toggleCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
    alignSelf: "flex-start",
  },

  toggleCircleActive: {
    alignSelf: "flex-end",
  },

  hoursContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
  },

  timeButton: {
    flex: 1,
    backgroundColor: "#222222",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#333333",
  },

  timeLabel: {
    color: "#A1A1AA",
    fontSize: 12,
    marginBottom: 4,
  },

  timeText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },

  separator: {
    color: "#8B5CF6",
    fontSize: 20,
    marginHorizontal: 10,
  },

  saveButtonContainer: {
    marginTop: 10,
    marginHorizontal: 4,
  },

});