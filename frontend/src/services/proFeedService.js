import API_URL from "../config/api";

export async function getProFeed() {
  const response = await fetch(`${API_URL}/pro-feed`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error cargando el feed Pro.");
  }

  return data;
}

export async function createReservation(userToken, store_id) {
  const response = await fetch(`${API_URL}/pro-feed/reservations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify({ store_id }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo generar la reserva.");
  }

  return data;
}

export async function redeemReservation(userToken, pin_code) {
  const response = await fetch(`${API_URL}/pro-feed/reservations/redeem`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify({ pin_code }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo validar el código.");
  }

  return data;
}

export async function updateStoreDiscount(
  userToken,
  store_id,
  discount_percent,
  discount_label
) {
  const response = await fetch(
    `${API_URL}/pro-feed/stores/${store_id}/discount`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        discount_percent,
        discount_label,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error actualizando el descuento.");
  }

  return data;
}