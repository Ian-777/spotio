const pool = require("../config/db");

const searchStoresForAdmin = async (q) => {
    const result = await pool.query(
        `
      SELECT
        s.store_id,
        s.name,
        s.address,
        c.name AS city_name,
        l.name AS locality_name,
        COALESCE(sp.is_verified, false) AS is_verified,
        COALESCE(sp.is_featured, false) AS is_featured,
        COALESCE(sp.views_count, 0) AS views_count,
        COALESCE(sp.whatsapp_clicks, 0) AS whatsapp_clicks,
        sp.plan_id,
        p.name AS plan_name,
        sp.plan_expires_at,
        sp.featured_until,
        (
          SELECT u.name
          FROM store_users su
          JOIN users u ON u.user_id = su.user_id
          WHERE su.store_id = s.store_id
            AND su.role = 'owner'
          LIMIT 1
        ) AS owner_name
      FROM stores s
      JOIN cities c ON s.city_id = c.city_id
      JOIN localities l ON s.locality_id = l.locality_id
      LEFT JOIN store_profiles sp ON sp.store_id = s.store_id
      LEFT JOIN plans p ON p.plan_id = sp.plan_id
      WHERE ($1::text IS NULL OR s.name ILIKE $1)
      ORDER BY s.store_id DESC
      LIMIT 100;
    `,
        [q ? `%${q}%` : null]
    );

    return result.rows;
};

const setStoreVerified = async (store_id, is_verified) => {
    const result = await pool.query(
        `
      UPDATE store_profiles
      SET is_verified = $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE store_id = $2
      RETURNING store_id, is_verified;
    `,
        [is_verified, store_id]
    );

    return result.rows[0] || null;
};

const getPlans = async () => {
    const result = await pool.query(
        `SELECT * FROM plans ORDER BY price ASC;`
    );
    return result.rows;
};

const activateStorePlan = async ({ store_id, plan_id, payment_method = "whatsapp_manual", transaction_ref = null, notes = "" }) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        // 1. Obtener datos del plan seleccionado
        const planRes = await client.query(
            `SELECT * FROM plans WHERE plan_id = $1`,
            [plan_id]
        );
        if (planRes.rows.length === 0) {
            throw new Error("Plan no encontrado");
        }
        const plan = planRes.rows[0];

        // 2. Definir si incluye destacado (Plan 3: SKODI Pro + Destacado)
        const isFeatured = Number(plan_id) === 3;

        // 3. Actualizar store_profiles con verificación, plan y vencimiento
        const updateRes = await client.query(
            `
            UPDATE store_profiles
            SET is_verified = true,
                plan_id = $1,
                plan_expires_at = NOW() + ($2 || ' days')::interval,
                is_featured = CASE WHEN $3 THEN true ELSE is_featured END,
                featured_until = CASE WHEN $3 THEN NOW() + ($2 || ' days')::interval ELSE featured_until END,
                updated_at = CURRENT_TIMESTAMP
            WHERE store_id = $4
            RETURNING *;
            `,
            [plan.plan_id, plan.duration_days, isFeatured, store_id]
        );

        if (updateRes.rows.length === 0) {
            throw new Error("Perfil del establecimiento no encontrado");
        }

        // 4. Registrar el pago en store_payments (si el plan tiene costo > 0)
        if (Number(plan.price) > 0) {
            await client.query(
                `
                INSERT INTO store_payments (store_id, plan_id, amount, payment_method, transaction_ref, status, notes)
                VALUES ($1, $2, $3, $4, $5, 'approved', $6);
                `,
                [store_id, plan.plan_id, plan.price, payment_method, transaction_ref, notes]
            );
        }

        await client.query("COMMIT");
        return {
            profile: updateRes.rows[0],
            plan: plan
        };
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

const getDashboardMetrics = async () => {
    const [revenueRes, storesStatsRes, expiringRes, recentPaymentsRes] = await Promise.all([
        pool.query(`
            SELECT
                COALESCE(SUM(amount) FILTER (
                    WHERE status = 'approved'
                      AND date_trunc('month', created_at) = date_trunc('month', NOW())
                ), 0) AS monthly_revenue,
                COALESCE(SUM(amount) FILTER (WHERE status = 'approved'), 0) AS total_revenue,
                COUNT(*) FILTER (
                    WHERE status = 'approved'
                      AND date_trunc('month', created_at) = date_trunc('month', NOW())
                )::int AS monthly_payments_count
            FROM store_payments;
        `),
        pool.query(`
            SELECT
                COUNT(*)::int AS total_stores,
                COUNT(*) FILTER (WHERE COALESCE(sp.plan_id, 1) = 1)::int AS basic_stores,
                COUNT(*) FILTER (WHERE sp.plan_id = 2)::int AS pro_stores,
                COUNT(*) FILTER (WHERE sp.plan_id = 3)::int AS featured_stores,
                COALESCE(SUM(sp.views_count), 0)::int AS total_views,
                COALESCE(SUM(sp.whatsapp_clicks), 0)::int AS total_whatsapp_clicks
            FROM stores s
            LEFT JOIN store_profiles sp ON sp.store_id = s.store_id;
        `),
        pool.query(`
            SELECT
                s.store_id,
                s.name,
                sp.whatsapp,
                sp.plan_id,
                p.name AS plan_name,
                sp.plan_expires_at,
                CEIL(EXTRACT(EPOCH FROM (sp.plan_expires_at - NOW())) / 86400)::int AS days_left
            FROM store_profiles sp
            JOIN stores s ON s.store_id = sp.store_id
            LEFT JOIN plans p ON p.plan_id = sp.plan_id
            WHERE sp.plan_id > 1
              AND sp.plan_expires_at IS NOT NULL
              AND sp.plan_expires_at <= NOW() + INTERVAL '7 days'
            ORDER BY sp.plan_expires_at ASC
            LIMIT 15;
        `),
        pool.query(`
            SELECT
                pay.payment_id,
                pay.store_id,
                s.name AS store_name,
                COALESCE(p.name, 'Plan SKODI') AS plan_name,
                pay.amount,
                pay.notes,
                pay.created_at
            FROM store_payments pay
            JOIN stores s ON s.store_id = pay.store_id
            LEFT JOIN plans p ON p.plan_id = pay.plan_id
            WHERE pay.status = 'approved'
            ORDER BY pay.created_at DESC
            LIMIT 10;
        `),
    ]);

    return {
        revenue: revenueRes.rows[0],
        stores: storesStatsRes.rows[0],
        expiringSoon: expiringRes.rows,
        recentPayments: recentPaymentsRes.rows,
    };
};

module.exports = {
    searchStoresForAdmin,
    setStoreVerified,
    getPlans,
    activateStorePlan,
    getDashboardMetrics,
};