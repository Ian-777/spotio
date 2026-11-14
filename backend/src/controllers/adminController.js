const adminModel = require("../models/adminModel");

const listStores = async (req, res) => {
    try {
        const q = (req.query.q || "").trim();
        const stores = await adminModel.searchStoresForAdmin(q || null);
        res.json(stores);
    } catch (error) {
        console.error("Error admin listStores:", error);
        res.status(500).json({
            message: "Error al obtener los establecimientos.",
        });
    }
};

const verifyStore = async (req, res) => {
    try {
        const { store_id } = req.params;
        const { is_verified } = req.body;

        if (typeof is_verified !== "boolean") {
            return res.status(400).json({
                message: "is_verified debe ser true o false.",
            });
        }

        const updated = await adminModel.setStoreVerified(
            Number(store_id),
            is_verified
        );

        if (!updated) {
            return res.status(404).json({
                message: "Establecimiento no encontrado.",
            });
        }

        res.json(updated);
    } catch (error) {
        console.error("Error admin verifyStore:", error);
        res.status(500).json({
            message: "Error al actualizar la verificación.",
        });
    }
};

const listPlans = async (req, res) => {
    try {
        const plans = await adminModel.getPlans();
        res.json(plans);
    } catch (error) {
        console.error("Error admin listPlans:", error);
        res.status(500).json({
            message: "Error al obtener los planes.",
        });
    }
};

const assignPlan = async (req, res) => {
    try {
        const { store_id } = req.params;
        const { plan_id, payment_method, transaction_ref, notes } = req.body;

        if (!plan_id) {
            return res.status(400).json({
                message: "Debes seleccionar un plan_id.",
            });
        }

        const result = await adminModel.activateStorePlan({
            store_id: Number(store_id),
            plan_id: Number(plan_id),
            payment_method: payment_method || "whatsapp_manual",
            transaction_ref: transaction_ref || null,
            notes: notes || "Activado desde panel admin",
        });

        res.json({
            message: "Plan activado y establecimiento verificado.",
            data: result,
        });
    } catch (error) {
        console.error("Error admin assignPlan:", error);
        res.status(500).json({
            message: error.message || "Error al activar el plan.",
        });
    }
};

const getMetrics = async (req, res) => {
    try {
        const metrics = await adminModel.getDashboardMetrics();
        res.json(metrics);
    } catch (error) {
        console.error("Error admin getMetrics:", error);
        res.status(500).json({
            message: "Error al obtener métricas del dashboard.",
        });
    }
};

module.exports = {
    listStores,
    verifyStore,
    listPlans,
    assignPlan,
    getMetrics,
};