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