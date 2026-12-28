import {
  useContext,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";

import {
  RegisterStoreContext,
} from "../../context/RegisterStoreContext";

import PrimaryButton from "../common/PrimaryButton";

const DAYS = [
  {
    id: 1,
    name: "Lunes",
  },
  {
    id: 2,
    name: "Martes",
  },
  {
    id: 3,
    name: "Miércoles",
  },
  {
    id: 4,
    name: "Jueves",
  },
  {
    id: 5,
    name: "Viernes",
  },
  {
    id: 6,
    name: "Sábado",
  },
  {
    id: 7,
    name: "Domingo",
  },
];

function createInitialHours() {
  return DAYS.map((day) => ({
    day_id: day.id,
    day: day.name,
    enabled: false,
    open: "08:00",
    close: "18:00",
  }));
}

export default function StepFourSchedule() {

  const {
    storeData,
    updateStoreData,
    setStep,
  } = useContext(
    RegisterStoreContext
  );

  const [hours, setHours] =
    useState(
      storeData.hours &&
        storeData.hours.length > 0
        ? storeData.hours
        : createInitialHours()
    );

  const [picker, setPicker] =
    useState(null);

  function updateDay(
    dayId,
    values
  ) {

    setHours((prev) =>
      prev.map((day) =>
        day.day_id === dayId
          ? {
            ...day,
            ...values,
          }
          : day
      )
    );

  }

  function timeToDate(time) {

    const [hour, minute] =
      time.split(":").map(Number);

    const date = new Date();

    date.setHours(
      hour,
      minute,
      0,
      0
    );

    return date;
  }

  function formatTime(date) {

    const hour =
      String(
        date.getHours()
      ).padStart(2, "0");

    const minute =
      String(
        date.getMinutes()
      ).padStart(2, "0");

    return `${hour}:${minute}`;

  }

  function handleTimeChange(
    event,
    selectedDate
  ) {

    if (
      Platform.OS === "android"
    ) {

      setPicker(null);

    }

    if (
      !selectedDate ||
      !picker
    ) {
      return;
    }

    updateDay(
      picker.dayId,
      {
        [picker.type]:
          formatTime(
            selectedDate
          ),
      }
    );

    if (
      Platform.OS === "ios"
    ) {

      setPicker(null);

    }

  }

  function handleContinue() {

    const enabledDays =
      hours.filter(
        (day) => day.enabled
      );

    if (
      enabledDays.length === 0
    ) {

      Alert.alert(
        "Horarios",
        "Selecciona al menos un día de atención."
      );

      return;

    }

    updateStoreData({
      hours,
    });

    setStep(5);

  }

  return (

    <ScrollView
      style={styles.container}
      contentContainerStyle={
        styles.contentContainer
      }
      showsVerticalScrollIndicator={
        false
      }
    >

      <Text
        style={styles.sectionTitle}
      >
        ¿Cuándo está abierto?
      </Text>

      <Text
        style={styles.sectionSubtitle}
      >
        Selecciona los días y horarios en los que atiende tu establecimiento.
      </Text>

      {hours.map((day) => (

        <View
          key={day.day_id}
          style={styles.dayCard}
        >

          <View
            style={styles.dayHeader}
          >

            <Text
              style={styles.dayName}
            >
              {day.day}
            </Text>

            <TouchableOpacity
              style={[
                styles.toggle,
                day.enabled &&
                styles.toggleActive,
              ]}
              onPress={() =>
                updateDay(
                  day.day_id,
                  {
                    enabled:
                      !day.enabled,
                  }
                )
              }
            >

              <View
                style={[
                  styles.toggleCircle,
                  day.enabled &&
                  styles.toggleCircleActive,
                ]}
              />

            </TouchableOpacity>

          </View>

          {day.enabled && (

            <View
              style={styles.hoursContainer}
            >

              <TouchableOpacity
                style={styles.timeButton}
                onPress={() => {

                  setPicker({
                    dayId:
                      day.day_id,
                    type: "open",
                  });

                }}
              >

                <Text
                  style={styles.timeLabel}
                >
                  Apertura
                </Text>

                <Text
                  style={styles.timeText}
                >
                  {day.open}
                </Text>

              </TouchableOpacity>

              <Text
                style={styles.separator}
              >
                →
              </Text>

              <TouchableOpacity
                style={styles.timeButton}
                onPress={() => {

                  setPicker({
                    dayId:
                      day.day_id,
                    type: "close",
                  });

                }}
              >

                <Text
                  style={styles.timeLabel}
                >
                  Cierre
                </Text>

                <Text
                  style={styles.timeText}
                >
                  {day.close}
                </Text>

              </TouchableOpacity>

            </View>

          )}

        </View>

      ))}

      {picker && (

        <DateTimePicker
          value={timeToDate(
            hours.find(
              (day) =>
                day.day_id ===
                picker.dayId
            )?.[picker.type] ||
            "08:00"
          )}
          mode="time"
          is24Hour={true}
          display={
            Platform.OS === "ios"
              ? "spinner"
              : "default"
          }
          onChange={
            handleTimeChange
          }
        />

      )}

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            updateStoreData({ hours });
            setStep(3);
          }}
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
      backgroundColor: "#0D0D0D",
    },

    contentContainer: {
      padding: 20,
      paddingBottom: 70,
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

    actionsRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginTop: 10,
      marginHorizontal: 4,
      marginBottom: 10,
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