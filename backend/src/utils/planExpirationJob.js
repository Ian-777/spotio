const pool = require("../config/db");

async function expireOutdatedPlans() {
    try {
        // 1. Bajar a Plan Básico (plan_id = 1) los planes vencidos
        const expiredPlans = await pool.query(`
            UPDATE store_profiles
            SET plan_id = 1,
                plan_expires_at = NULL,
                updated_at = CURRENT_TIMESTAMP
            WHERE plan_id > 1
              AND plan_expires_at IS NOT NULL
              AND plan_expires_at <= NOW()
            RETURNING store_id;
        `);

        // 2. Quitar estado "Destacado" si featured_until ya venció
        const expiredFeatured = await pool.query(`
            UPDATE store_profiles
            SET is_featured = false,
                featured_until = NULL,
                updated_at = CURRENT_TIMESTAMP
            WHERE is_featured = true
              AND featured_until IS NOT NULL
              AND featured_until <= NOW()
            RETURNING store_id;
        `);

        if (expiredPlans.rowCount > 0 || expiredFeatured.rowCount > 0) {
            console.log(
                `⏰ [SKODI CRON] Planes vencidos bajados a Básico: ${expiredPlans.rowCount} | Destacados expirados: ${expiredFeatured.rowCount}`
            );
        }
    } catch (error) {
        console.error("❌ [SKODI CRON] Error verificando vencimiento de planes:", error.message);
    }
}

function startPlanExpirationJob() {
    // Ejecutar inmediatamente al encender el servidor
    expireOutdatedPlans();

    // Repetir automáticamente cada 1 hora (3600000 ms)
    const ONE_HOUR_MS = 60 * 60 * 1000;
    setInterval(expireOutdatedPlans, ONE_HOUR_MS);
}

module.exports = {
    expireOutdatedPlans,
    startPlanExpirationJob,
};