const favoritesModel = require("../models/favoritesModel");

const addFavorite = async (req, res) => {
  try {
    const { store_id } = req.body;

    const favorite =
      await favoritesModel.addFavorite(
        req.user.user_id,
        store_id
      );

    res.status(201).json(favorite);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Error al agregar favorito",
    });
  }
};

const getFavorites = async (req, res) => {
  try {
    const favorites =
      await favoritesModel.getFavoritesByUser(
        req.user.user_id
      );

    res.json(favorites);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Error al obtener favoritos",
    });
  }
};

const removeFavorite = async (req, res) => {
  try {
    const { store_id } = req.params;

    await favoritesModel.removeFavorite(
      req.user.user_id,
      store_id
    );

    res.json({
      message: "Favorito eliminado",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Error al eliminar favorito",
    });
  }
};

const checkFavorite = async (req, res) => {
  try {
    const { store_id } = req.params;

    const favorite =
      await favoritesModel.isFavorite(
        req.user.user_id,
        Number(store_id)
      );

    res.json({ is_favorite: favorite });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Error al verificar favorito",
    });
  }
};

module.exports = {
  addFavorite,
  getFavorites,
  removeFavorite,
  checkFavorite,
};