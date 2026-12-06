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

export async function getCategories() {
  const response = await fetch(
    `${API_URL}/api/categories`
  );

  if (!response.ok) {
    throw new Error(
      "No se pudieron obtener las categorías."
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

export async function getStoreCategories(token, store_id) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}/categories`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "No se pudieron obtener las categorías del establecimiento."
    );
  }

  return data;
}

export async function updateStoreCategories(
  token,
  store_id,
  categoryIds,
  subcategoryIds
) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}/categories`,
    {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        category_ids: categoryIds,
        subcategory_ids: subcategoryIds,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "No se pudieron actualizar las categorías."
    );
  }

  return data;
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

export async function getStoreById(store_id, skipView = false) {
  const query = skipView ? "?skip_view=true" : "";
  const response = await fetch(
    `${API_URL}/stores/${store_id}${query}`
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

export async function getStoreAdmins(token, store_id) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}/admins`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      "No se pudieron obtener los administradores."
    );
  }

  return data;
}

export async function addStoreAdmin(
  token,
  store_id,
  email,
  role
) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}/admins`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({ email, role }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      "No se pudo agregar al administrador."
    );
  }

  return data;
}

export async function updateStoreAdminRole(
  token,
  store_id,
  user_id,
  role
) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}/admins/${user_id}`,
    {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({ role }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      "No se pudo actualizar el rol."
    );
  }

  return data;
}

export async function removeStoreAdmin(
  token,
  store_id,
  user_id
) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}/admins/${user_id}`,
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
      "No se pudo eliminar al administrador."
    );
  }

  return data;
}

export async function getStoreEvents(token, store_id) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}/events`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      "No se pudieron obtener los eventos."
    );
  }

  return data;
}


export async function getTags() {
  const response = await fetch(
    `${API_URL}/api/tags`
  );

  if (!response.ok) {
    throw new Error(
      "No se pudieron obtener las características."
    );
  }

  return await response.json();
}

export async function getStoreTagIds(token, store_id) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}/tags`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      "No se pudieron obtener las características."
    );
  }

  return data.tag_ids;
}

export async function updateStoreTags(
  token,
  store_id,
  tagIds
) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}/tags`,
    {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        tag_ids: tagIds,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      "No se pudieron actualizar las características."
    );
  }

  return data;
}


export async function uploadStoreVideo(
  token,
  store_id,
  file
) {
  const formData = new FormData();

  formData.append("video", {
    uri: file.uri,
    name: file.name,
    type: file.type,
  });

  const response = await fetch(
    `${API_URL}/stores/${store_id}/video`,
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
        "No se pudo subir el video."
    );
  }

  return data;
}

export async function deleteStoreVideo(
  token,
  store_id
) {
  const response = await fetch(
    `${API_URL}/stores/${store_id}/video`,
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
        "No se pudo eliminar el video."
    );
  }

  return data;
}


export async function getStorePayments(token, store_id) {
  const response = await fetch(`${API_URL}/stores/${store_id}/payments`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error cargando historial de pagos");
  }

  return data;
}