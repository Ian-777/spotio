# SKODI
https://skodi.co/

Aplicación móvil full-stack para descubrir lugares, establecimientos, actividades y eventos locales en Colombia. Permite a los usuarios explorar sitios cercanos en un mapa interactivo, calcular distancias, compartir reseñas y registrar sus propios negocios o eventos.

---

## Características principales

* **Exploración en mapa interactivo:** Visualización de lugares y eventos cercanos con Google Maps SDK y cálculo de distancias en tiempo real.
* **Autenticación:** Inicio de sesión tradicional y con Google (`@react-native-google-signin/google-signin`).
* **Gestión de establecimientos y eventos:** Registro de lugares con carga de fotos, videos y selección de fechas/horarios.
* **Comunidad y reseñas:** Comentarios y publicación de fotos en establecimientos y eventos.
* **Geocodificación en backend:** Procesamiento de direcciones y coordenadas del lado del servidor para optimizar costos y rendimiento.

---

## Stack tecnológico

**Frontend (Móvil)**
* [React Native](https://reactnative.dev/) & [Expo](https://expo.dev/)
* Google Maps SDK for Android
* `@react-native-google-signin/google-signin`
* `expo-location` (geolocalización en primer plano)
* `expo-image-picker` & `expo-video` (multimedia)
* `@react-native-community/datetimepicker`
* EAS Build (compilación y generación de `.apk` y `.aab`)

**Backend & Base de datos**
* Node.js (`pg-pool`)
* PostgreSQL

---

## Requisitos previos

* [Node.js](https://nodejs.org/) (v18 o superior recomendada)
* [PostgreSQL](https://www.postgresql.org/)
* Cuenta de [Expo](https://expo.dev/) y `eas-cli` (`npm install -g eas-cli`)
* Proyecto en [Google Cloud Console](https://console.cloud.google.com/) con:
  * **Maps SDK for Android** habilitado
  * **Credenciales OAuth 2.0** (cliente Web + clientes Android)

---

## Instalación y desarrollo local

1. **Clonar el repositorio**
   ```bash
   git clone [https://github.com/TU_USUARIO/TU_REPOSITORIO.git](https://github.com/TU_USUARIO/TU_REPOSITORIO.git)
   cd TU_REPOSITORIO

Instalar dependencias
npm install

ejecutar frontend
npx expo start

ejecutar backend
npm run dev

Compilación con EAS Build (Android)
# Generar APK para pruebas directas
eas build -p android --profile preview

# Generar AAB para producción / Google Play Console
eas build -p android --profile production

Configuración crítica de Google Cloud & Play App Signing
Para que Google Maps y Google Sign-In funcionen tanto en builds de prueba (.apk) como en versiones descargadas desde Google Play (.aab), asegúrate de registrar las huellas digitales SHA-1 correspondientes bajo el paquete co.skodi.app:

Maps SDK for Android (Clave de API):

Restringir la clave únicamente a Maps SDK for Android (no habilitar Geocoding API si se gestiona en el backend).

En Aplicaciones de Android, agregar el paquete co.skodi.app con:

El SHA-1 de la Clave de subida (EAS Keystore).

Los SHA-1 de la Clave de firma de la app de Google Play Console (si usas firma híbrida poscuántica, incluye tanto la clásica heredada como la clásica nueva).

Google Sign-In (ID de clientes de OAuth 2.0):

Crear un cliente Android para cada uno de los mismos SHA-1 bajo el paquete co.skodi.app.

Tip de depuración: Si el mapa aparece en gris o el login falla en la versión de Play Store, puedes ver la huella exacta que está enviando el dispositivo ejecutando:

adb logcat -c && adb logcat | grep -A 6 "Authorization failure"

Licencia
Este proyecto es de uso privado / propietario. (Modifica esta sección si decides usar MIT u otra licencia).