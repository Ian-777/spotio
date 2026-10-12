const adminModel = require("../models/adminModel");

const listStores = async (req, res) => {
    try {

        const q = (req.query.q || "").trim();

        const stores =
            await adminModel.searchStoresForAdmin(q || null);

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

        const updated =
            await adminModel.setStoreVerified(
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

module.exports = {
    listStores,
    verifyStore,
};