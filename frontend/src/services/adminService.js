import API_URL from "../config/api";

export async function checkIsAdmin(token) {
  const response = await fetch(
    `${API_URL}/api/auth/me`,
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
        "No se pudo verificar el usuario."
    );
  }

  return Boolean(data.is_admin);
}