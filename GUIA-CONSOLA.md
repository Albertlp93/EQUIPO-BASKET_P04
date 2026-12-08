# Guía de pasos manuales (consola de Firebase, despliegue y emulador)

Estos pasos necesitan tu cuenta de Google y de Expo. Cada uno lleva la captura que va al documento de entrega.

## 1. App Android en Firebase → `google-services.json`  (rúbrica móvil)

1. Consola de Firebase → proyecto **equipo-basket-p02** → ⚙ Configuración del proyecto → General → **Añadir app** → Android.
2. Nombre del paquete: `com.albertlp93.equipobasket` (tiene que coincidir con `react-native/app.json`). Apodo: `EQUIPO BASKET Android`. El SHA-1 no hace falta.
3. **Descargar google-services.json** y guardarlo en `react-native/google-services.json`. Los pasos de Gradle que propone la consola NO hay que hacerlos: los aplica el plugin de Expo.
4. 📸 Capturas: formulario de registro y pantalla de descarga del JSON (equivalen a IMG01 e IMG02 del enunciado).

## 2. Clave VAPID para la web  (rúbrica web)

1. ⚙ Configuración del proyecto → **Cloud Messaging**. Comprueba que «API de Firebase Cloud Messaging (V1)» está **habilitada**.
2. Abajo, «Configuración web» → **Certificados push web** → **Generar par de claves**.
3. Copia la clave pública y pégala en `angular/src/environments/environment.ts`, en `vapidKey`.
4. 📸 Capturas: pestaña Cloud Messaging con la API V1 habilitada y la clave generada; y General → «Tus apps» con la app web y la Android.

## 3. Desplegar Cloud Functions y reglas  (rúbrica Cloud Functions)

Desde la raíz del repo, en tu PC:

```bash
npm install -g firebase-tools
firebase login
cd functions && npm install && npm test && cd ..
firebase deploy --only functions,firestore:rules
```

- El primer despliegue activa solas varias APIs (Cloud Functions, Cloud Build, Artifact Registry, Eventarc, Cloud Run). Si pregunta, responde **sí**.
- Si pregunta cuántos días guardar las imágenes de contenedor, deja **1** (así no suma coste en Artifact Registry).
- Si falla con «Permission denied while using the Eventarc Service Agent», espera 5 minutos y repite el deploy: es normal la primera vez.
- 📸 Capturas: salida del deploy y consola → Functions con `notificarNuevoJugador` y `notificarJugadorActualizado`.

## 4. Compilar el APK con EAS Build

```bash
cd react-native
npm install
npx eas-cli login                 # cuenta gratuita de expo.dev
npx eas-cli build --platform android --profile preview
```

- Pregunta si crear el proyecto EAS → **Yes** (añade `extra.eas.projectId` a `app.json`, súbelo al repo).
- Pregunta si generar un keystore → **Yes**.
- En la cola gratuita tarda unos 10-20 minutos. Al acabar da un enlace para descargar el `.apk`.
- 📸 Captura de la build terminada en expo.dev.

## 5. Emulador Android

1. Android Studio → Device Manager → **Create device** → Pixel 8 → imagen **API 35 con «Google Play»** (sin Google Play services no hay FCM).
2. Arranca el emulador y arrastra el `.apk` encima para instalarlo.
3. Abre EQUIPO BASKET y pulsa **Permitir** en el aviso de notificaciones. 📸 Captura del permiso.

## 6. Prueba completa (capturas para el documento)

1. `cd angular && npm start` → http://localhost:4200 → **Activar notificaciones** → Permitir. 📸 Aviso del navegador y botón «Notificaciones activas».
2. Consola → Firestore → colección `dispositivos`: debe haber un documento `web` y otro `android`. 📸
3. En la app Angular, **edita** un jugador (por ejemplo, sus puntos por partido) y guarda:
   - Angular con la pestaña visible: aviso morado con botón «Ver ficha». 📸
   - Angular con la pestaña en segundo plano: notificación del sistema. 📸
   - Emulador con la app abierta: banner con «Ver». 📸
   - Emulador con la app en segundo plano: notificación en la barra; al tocarla abre la ficha. 📸
4. Repite con **Nuevo** jugador (notificación «Nuevo jugador en EQUIPO BASKET»). 📸
5. Consola → Functions → Registros: línea «Notificación enviada» con `enviados: 2`. 📸
