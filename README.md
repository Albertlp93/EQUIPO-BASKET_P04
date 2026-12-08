# EQUIPO BASKET · Producto 4 · Notificaciones push (FCM + Cloud Functions)

Ampliación de las apps de los productos 2 (Angular) y 3 (React Native): cuando se **crea** o se **actualiza** un
jugador en Cloud Firestore, una Cloud Function envía una notificación push con Firebase Cloud Messaging a todos
los navegadores y móviles registrados.

```
EQUIPO-BASKET_P04/
├─ functions/        Cloud Functions (Node 22): notificarNuevoJugador y notificarJugadorActualizado
├─ angular/          App web (Producto 2) + Firebase Messaging, permiso del navegador y service worker
├─ react-native/     App móvil (Producto 3) + @react-native-firebase/messaging, permisos y código en App.js
├─ firestore.rules   Reglas: colección players (P2) + colección dispositivos (tokens FCM)
├─ firebase.json     Configuración de Firebase CLI (functions, reglas)
└─ .codesandbox/     Arranca la app Angular (puerto 4200) y la web de Expo (puerto 8081)
```

## Cómo funciona

```
App Angular ──token──┐                         ┌──push──► navegador (service worker / aviso en la página)
                     ├──► Firestore: dispositivos
App Android ──token──┘            ▲            └──push──► móvil Android (barra de notificaciones / aviso en la app)
                                  │
Firestore: players ──alta/cambio──► Cloud Function ──sendEachForMulticast──► FCM
```

1. Cada app pide permiso de notificaciones, obtiene su **token FCM** y lo guarda en `dispositivos/{token}`.
2. `onDocumentCreated('players/{id}')` y `onDocumentUpdated('players/{id}')` leen los tokens y envían el mensaje.
3. Los tokens que FCM da por caducados se borran solos.
4. Al tocar la notificación se abre la ficha del jugador creado o modificado.

## Puesta en marcha

Requisitos: Node 22 y Firebase CLI (`npm i -g firebase-tools`). Proyecto Firebase `equipo-basket-p02` en plan Blaze.

```bash
# Cloud Functions y reglas
cd functions && npm install && npm test && cd ..
firebase login
firebase deploy --only functions,firestore:rules

# App web
cd angular && npm install && npm start            # http://localhost:4200 → «Activar notificaciones»

# App móvil (APK para el emulador o un móvil Android)
cd react-native && npm install
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

Antes hay que pegar la clave VAPID en `angular/src/environments/environment.ts` y copiar
`google-services.json` en `react-native/` (ver `GUIA-CONSOLA.md`).

## CodeSandbox

`.codesandbox/tasks.json` instala las tres carpetas y arranca Angular (4200) y Expo web (8081).
Las notificaciones web solo funcionan abriendo la vista previa en una **pestaña propia** (dentro del iframe el navegador
no deja pedir permiso). En la web de Expo las push están desactivadas: `@react-native-firebase` es solo nativo.
