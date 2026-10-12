import API_URL from "../config/api";

export async function getEventTypes() {
  const response = await fetch(
    `${API_URL}/events/types`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      "No se pudieron obtener los tipos de evento."
    );
  }

  return data;
}

export async function createEvent(
  token,
  eventData,
  imageUri
) {
  const formData = new FormData();

  formData.append("name", eventData.name);
  formData.append("description", eventData.description || "");
  formData.append("start_date", eventData.start_date);
  formData.append("start_time", eventData.start_time || "");
  formData.append("end_date", eventData.end_date || "");
  formData.append("end_time", eventData.end_time || "");
  formData.append("address", eventData.address || "");
  formData.append("event_type_id", String(eventData.event_type_id));

  if (eventData.latitude !== null && eventData.latitude !== undefined) {
    formData.append("latitude", String(eventData.latitude));
  }

  if (eventData.longitude !== null && eventData.longitude !== undefined) {
    formData.append("longitude", String(eventData.longitude));
  }

  if (eventData.store_id) {
    formData.append("store_id", String(eventData.store_id));
  }

  if (imageUri) {
    formData.append("image", {
      uri: imageUri,
      name: "event.jpg",
      type: "image/jpeg",
    });
  }

  const response = await fetch(
    `${API_URL}/events`,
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
      "No se pudo crear el evento."
    );
  }

  return data;
}


export async function getEventDetails(event_id) {
  const response = await fetch(
    `${API_URL}/events/${event_id}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      "No se pudo obtener el evento."
    );
  }

  return data;
}


export async function uploadEventImages(
  token,
  event_id,
  imageUris
) {
  const formData = new FormData();

  imageUris.forEach((uri, index) => {
    formData.append("images", {
      uri,
      name: `event-gallery-${index}.jpg`,
      type: "image/jpeg",
    });
  });

  const response = await fetch(
    `${API_URL}/events/${event_id}/images`,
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

export async function deleteEventImage(
  token,
  event_id,
  image_id
) {
  const response = await fetch(
    `${API_URL}/events/${event_id}/images/${image_id}`,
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


export async function getEventComments(event_id) {
  const response = await fetch(
    `${API_URL}/events/${event_id}/comments`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      "No se pudieron obtener los comentarios."
    );
  }

  return data;
}

export async function createEventComment(
  token,
  event_id,
  comment,
  mediaItems = []
) {
  const formData = new FormData();

  formData.append("comment", comment);

  mediaItems.forEach((item, index) => {
    formData.append("media", {
      uri: item.uri,
      name: item.name || `comment-media-${index}`,
      type: item.type,
    });
  });

  const response = await fetch(
    `${API_URL}/events/${event_id}/comments`,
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
      "No se pudo publicar el comentario."
    );
  }

  return data;
}

export async function deleteEventComment(
  token,
  event_id,
  comment_id
) {
  const response = await fetch(
    `${API_URL}/events/${event_id}/comments/${comment_id}`,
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
      "No se pudo eliminar el comentario."
    );
  }

  return data;
}

export async function archiveEvent(token, event_id) {
  const response = await fetch(
    `${API_URL}/events/${event_id}/archive`,
    {
      method: "PUT",

      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      "No se pudo archivar el evento."
    );
  }

  return data;
}

export async function getArchivedEvents(token) {
  const response = await fetch(
    `${API_URL}/events/archived/mine`,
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
      "No se pudieron obtener los eventos archivados."
    );
  }

  return data;
}

export async function republishEvent(token, event_id, dates) {
  const response = await fetch(
    `${API_URL}/events/${event_id}/republish`,
    {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify(dates),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      "No se pudo republicar el evento."
    );
  }

  return data;
}


export async function updateEventSchedule(
  token,
  event_id,
  dates,
  imageUri
) {
  const formData = new FormData();

  formData.append("start_date", dates.start_date);
  formData.append("start_time", dates.start_time || "");
  formData.append("end_date", dates.end_date || "");
  formData.append("end_time", dates.end_time || "");

  if (imageUri) {
    formData.append("image", {
      uri: imageUri,
      name: "event.jpg",
      type: "image/jpeg",
    });
  }

  const response = await fetch(
    `${API_URL}/events/${event_id}/schedule`,
    {
      method: "PUT",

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
      "No se pudo actualizar el evento."
    );
  }

  return data;
}


export async function getMyEvents(token, status) {
  const response = await fetch(
    `${API_URL}/events/mine?status=${status}`,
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
        "No se pudieron obtener tus eventos."
    );
  }

  return data;
}

export async function getEventForManagement(token, event_id) {
  const response = await fetch(
    `${API_URL}/events/${event_id}/manage`,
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
        "No se pudo obtener el evento."
    );
  }

  return data;
}


export async function getPendingEvents(token) {
  const response = await fetch(
    `${API_URL}/events/pending`,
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
        "No se pudieron obtener los eventos pendientes."
    );
  }

  return data;
}

export async function moderateEvent(
  token,
  event_id,
  status
) {
  const response = await fetch(
    `${API_URL}/events/${event_id}/moderate`,
    {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({ status }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "No se pudo moderar el evento."
    );
  }

  return data;
}