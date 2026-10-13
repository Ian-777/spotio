import API_URL from "../config/api";

export async function getFavorites(token) {
  const response = await fetch(
    `${API_URL}/api/favorites`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "No se pudieron obtener los favoritos."
    );
  }

  return data;
}

export async function addFavorite(
  token,
  store_id
) {
  const response = await fetch(
    `${API_URL}/api/favorites`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        store_id,
      }),
    }
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "No se pudo guardar favorito."
    );
  }

  return data;
}

export async function removeFavorite(
  token,
  store_id
) {
  const response = await fetch(
    `${API_URL}/api/favorites/${store_id}`,
    {
      method: "DELETE",

      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "No se pudo eliminar favorito."
    );
  }

  return data;
}

export async function checkFavorite(token, store_id) {
  const response = await fetch(
    `${API_URL}/api/favorites/${store_id}/check`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "No se pudo verificar el favorito."
    );
  }

  return Boolean(data.is_favorite);
}