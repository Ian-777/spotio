export const CATEGORY_ICONS = {
  "Comer": "restaurant-outline",
  "Beber": "wine-outline",
  "Actividades": "game-controller-outline",
  "Eventos": "calendar-outline",
  "Servicios": "construct-outline",
  "Compras": "bag-outline",
  "Mascotas": "paw-outline",
  "Turismo": "compass-outline",
};

export const DEFAULT_CATEGORY_ICON = "location";

export function getCategoryIcon(categoryName) {
  return CATEGORY_ICONS[categoryName] || DEFAULT_CATEGORY_ICON;
}