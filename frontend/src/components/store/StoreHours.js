import React, { useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

import {
  Ionicons,
  MaterialIcons,
} from "@expo/vector-icons";

const DAYS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

function getTodayDayOfWeek() {
  const jsDay = new Date().getDay(); // 0 = Domingo, 1 = Lunes ... 6 = Sábado
  return jsDay === 0 ? 7 : jsDay;
}

export default function StoreHours({
  store,
}) {
  const [expanded, setExpanded] = useState(false);

  if (!store?.hours?.length) {
    return null;
  }

  const todayNumber = getTodayDayOfWeek();
  const todayHour = store.hours.find(
    (h) => Number(h.day_of_week) === todayNumber
  );

  const formatRange = (hour) => {
    if (!hour || hour.is_closed) return "Cerrado";
    return `${hour.open_time.slice(0, 5)} - ${hour.close_time.slice(0, 5)}`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>
        Horarios
      </Text>

      <View style={styles.card}>
        <TouchableOpacity
          style={styles.headerRow}
          activeOpacity={0.8}
          onPress={() => setExpanded((prev) => !prev)}
        >
          <View style={styles.headerLeft}>
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: store.status?.is_open
                    ? "rgba(34,197,94,0.14)"
                    : "rgba(245,158,11,0.14)",
                },
              ]}
            >
              <MaterialIcons
                name="schedule"
                size={20}
                color={
                  store.status?.is_open ? "#22C55E" : "#F59E0B"
                }
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.statusLabel,
                  {
                    color: store.status
                      ? store.status.is_open
                        ? "#22C55E"
                        : "#F59E0B"
                      : "#FFFFFF",
                  },
                ]}
              >
                {store.status
                  ? store.status.label
                  : `Hoy (${DAYS[todayNumber - 1]})`}
              </Text>

              <Text style={styles.todaySummary}>
                Hoy · {formatRange(todayHour)}
              </Text>
            </View>
          </View>

          <View style={styles.toggleBadge}>
            <Text style={styles.toggleText}>
              {expanded ? "Ocultar" : "Semana"}
            </Text>
            <Ionicons
              name={expanded ? "chevron-up" : "chevron-down"}
              size={15}
              color="#A78BFA"
            />
          </View>
        </TouchableOpacity>

        {expanded && (
          <View style={styles.weekList}>
            {store.hours.map((hour) => {
              const isToday = Number(hour.day_of_week) === todayNumber;

              return (
                <View
                  key={hour.day_of_week}
                  style={[
                    styles.row,
                    isToday && styles.rowToday,
                  ]}
                >
                  <Text
                    style={[
                      styles.day,
                      isToday && styles.dayToday,
                    ]}
                  >
                    {DAYS[hour.day_of_week - 1]}
                    {isToday ? " (Hoy)" : ""}
                  </Text>

                  <Text
                    style={[
                      styles.time,
                      hour.is_closed && styles.timeClosed,
                      isToday && !hour.is_closed && styles.timeToday,
                    ]}
                  >
                    {formatRange(hour)}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 14,
  },

  card: {
    backgroundColor: "#161618",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },

  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  statusLabel: {
    fontSize: 15,
    fontWeight: "700",
  },

  todaySummary: {
    color: "#A1A1AA",
    fontSize: 13,
    marginTop: 2,
  },

  toggleBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(124,58,237,0.14)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 4,
  },

  toggleText: {
    color: "#C4B5FD",
    fontSize: 12,
    fontWeight: "700",
  },

  weekList: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.07)",
    gap: 4,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 8,
  },

  rowToday: {
    backgroundColor: "rgba(124,58,237,0.12)",
  },

  day: {
    color: "#D4D4D8",
    fontSize: 14,
  },

  dayToday: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  time: {
    color: "#A1A1AA",
    fontSize: 14,
  },

  timeToday: {
    color: "#C4B5FD",
    fontWeight: "700",
  },

  timeClosed: {
    color: "#71717A",
  },
});