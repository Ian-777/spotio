const DAY_NAMES_PLURAL = [
    "domingos",
    "lunes",
    "martes",
    "miércoles",
    "jueves",
    "viernes",
    "sábados",
];

export function formatRecurrenceDays(recurrenceDays) {
    if (!Array.isArray(recurrenceDays) || recurrenceDays.length === 0) {
        return null;
    }

    const sorted = [...new Set(recurrenceDays.map(Number))]
        .filter((d) => d >= 0 && d <= 6)
        .sort((a, b) => a - b);

    if (sorted.length === 0) return null;
    if (sorted.length === 7) return "Todos los días";

    const names = sorted.map((d) => DAY_NAMES_PLURAL[d]);

    if (names.length === 1) {
        return `Todos los ${names[0]}`;
    }

    const last = names.pop();
    return `Todos los ${names.join(", ")} y ${last}`;
}

export function formatEventSchedule(event) {
    const recurrenceText = formatRecurrenceDays(event?.recurrence_days);
    if (recurrenceText) {
        return recurrenceText;
    }

    const startText = formatEventDate(event?.start_date);
    if (event?.end_date && event.end_date !== event.start_date) {
        return `${startText} — ${formatEventDate(event.end_date)}`;
    }

    return startText;
}

export function formatEventDate(date) {

    if (!date) {
        return "Fecha por confirmar";
    }

    try {

        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) {
            return "Fecha por confirmar";
        }

        return parsed.toLocaleDateString("es-CO", {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "America/Bogota",
        });

    } catch {

        return "Fecha por confirmar";

    }

}

export function formatEventTime(time) {

    if (!time) {
        return "";
    }

    const parts = String(time).split(":");

    if (parts.length < 2) {
        return time;
    }

    let hour = Number(parts[0]);

    const minutes = parts[1];

    const period = hour >= 12 ? "PM" : "AM";

    hour = hour % 12 || 12;

    return `${hour}:${minutes} ${period}`;

}