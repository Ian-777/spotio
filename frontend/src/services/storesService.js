import API_URL from "../config/api";

export async function getCities() {
  const response = await fetch(
    `${API_URL}/api/cities`
  );

  if (!response.ok) {
    throw new Error(
      "No se pudieron obtener las ciudades."
    );
  }

  return await response.json();
}

export async function getLocalities(
  city_id
) {
  const response = await fetch(
    `${API_URL}/api/localities/${city_id}`
  );

  if (!response.ok) {
    throw new Error(
      "No se pudieron obtener las localidades."
    );
  }

  return await response.json();
}

export async function getNeighborhoods(
  locality_id
) {
  const response = await fetch(
    `${API_URL}/api/neighborhoods/${locality_id}`
  );

  if (!response.ok) {
    throw new Error(
      "No se pudieron obtener los barrios."
    );
  }

  return await response.json();
}

export async function getSubcategories(
  category_id
) {
  const response = await fetch(
    `${API_URL}/api/subcategories/${category_id}`
  );

  if (!response.ok) {
    throw new Error(
      "No se pudieron obtener las subcategorías."
    );
  }

  return await response.json();
}

export async function getMyStores(token) {
  const response = await fetch(
    `${API_URL}/stores/mine`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      "No se pudieron obtener tus establecimientos."
    );
  }

  return await response.json();
}

export async function getStoreById(store_id) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "No se pudo obtener el establecimiento."
    );
  }

  return data;
}

export async function updateStoreBasicInfo(
  token,
  store_id,
  storeData
) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}`,
    {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify(storeData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "No se pudo actualizar el establecimiento."
    );
  }

  return data;
}


export async function updateStoreHours(
  token,
  store_id,
  hours
) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}/hours`,
    {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({ hours }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "No se pudieron actualizar los horarios."
    );
  }

  return data;
}

export async function uploadStoreCoverImage(
  token,
  store_id,
  imageUri
) {
  const formData = new FormData();

  formData.append("coverImage", {
    uri: imageUri,
    name: "cover.jpg",
    type: "image/jpeg",
  });

  const response = await fetch(
    `${API_URL}/stores/${store_id}/photos/cover`,
    {
      method: "POST",

      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "No se pudo actualizar la portada."
    );
  }

  return data;
}

export async function uploadStoreGalleryImages(
  token,
  store_id,
  imageUris
) {
  const formData = new FormData();

  imageUris.forEach((uri, index) => {
    formData.append("gallery", {
      uri,
      name: `gallery-${index}.jpg`,
      type: "image/jpeg",
    });
  });

  const response = await fetch(
    `${API_URL}/stores/${store_id}/photos/gallery`,
    {
      method: "POST",

      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "No se pudieron agregar las fotos."
    );
  }

  return data;
}

export async function deleteStorePhoto(
  token,
  store_id,
  image_id
) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}/photos/${image_id}`,
    {
      method: "DELETE",

      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "No se pudo eliminar la foto."
    );
  }

  return data;
}

export async function updateStoreSocialLinks(
  token,
  store_id,
  socialLinks
) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}/social-links`,
    {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        social_links: socialLinks,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "No se pudieron actualizar las redes sociales."
    );
  }

  return data;
}