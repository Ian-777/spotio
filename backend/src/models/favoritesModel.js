const pool = require("../config/db");


// =============================
// AGREGAR FAVORITO
// =============================
const addFavorite = async (
  user_id,
  store_id
) => {

  const query = `
    INSERT INTO favorites (
      user_id,
      store_id
    )

    VALUES ($1, $2)

    RETURNING *;
  `;


  const result = await pool.query(
    query,
    [
      user_id,
      store_id
    ]
  );


  return result.rows[0];

};




// =============================
// OBTENER FAVORITOS DEL USUARIO
// =============================
const getFavoritesByUser = async (
  user_id
) => {

  const query = `

    SELECT

      favorites.favorite_id,
      favorites.store_id,
      favorites.created_at

    FROM favorites

    WHERE favorites.user_id = $1

    ORDER BY favorites.created_at DESC;

  `;

  const result = await pool.query(
    query,
    [
      user_id
    ]
  );

  return result.rows;

};


// =============================
// ELIMINAR FAVORITO
// =============================
const removeFavorite = async (
  user_id,
  store_id
) => {


  const query = `

    DELETE FROM favorites

    WHERE user_id = $1

    AND store_id = $2;

  `;



  await pool.query(
    query,
    [
      user_id,
      store_id
    ]
  );

};





// =============================
// ¿ES FAVORITO?
// =============================
const isFavorite = async (
  user_id,
  store_id
) => {

  const result = await pool.query(
    `
      SELECT 1
      FROM favorites
      WHERE user_id = $1
        AND store_id = $2
      LIMIT 1;
    `,
    [user_id, store_id]
  );

  return result.rows.length > 0;

};


module.exports = {
  addFavorite,
  getFavoritesByUser,
  removeFavorite,
  isFavorite,
};