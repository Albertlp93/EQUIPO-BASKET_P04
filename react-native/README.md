# EQUIPO BASKET · App móvil (Producto 3 + notificaciones push del Producto 4)

App móvil de la plantilla de EQUIPO BASKET hecha con **React Native + Expo**. Lee los jugadores de la base de datos
**Cloud Firestore** del proyecto Firebase `equipo-basket-p02` (la misma del Producto 2).

## Pantallas

| Pantalla | Qué muestra |
|---|---|
| **Inicio** | Título y listado infinito (`FlatList`) con todos los jugadores de Firestore. Componente de clase: los lee en `componentDidMount`. |
| **Detalle** | Los 14 campos del jugador leídos de Firestore. Tocar la foto la abre a pantalla completa con zoom (1x a 3x). |
| **Multimedia** | Vídeo del jugador (`videoUrl` de Firebase Storage) con 7 controles: reproducir/pausa, reiniciar, -10 s, +10 s, silenciar, velocidad y pantalla completa, más barra de progreso. |

Navegación: Stack de React Navigation con flecha de volver atrás y botón **Inicio** en la cabecera.

## Arrancar

Requisitos: Node 22.

```bash
npm install
npm run web        # en el navegador (http://localhost:8081)
npm start          # QR para abrirla en el móvil con Expo Go
```

En CodeSandbox se arranca sola (`.codesandbox/tasks.json` de la raíz): lanza `expo start --web` en el puerto 8081.

## Estructura

```
App.js                         Stack de navegación con las 3 pantallas
src/config/firebase.js         initializeApp + Firestore
src/services/players.js        lecturas de Firestore (getPlayers, getPlayer)
src/navigation/headerOptions.js  estilo de la cabecera y botón Inicio
src/theme/colors.js            paleta del Producto 1
src/screens/                   InicioScreen, DetalleScreen, MultimediaScreen
src/components/                PlayerCard, ImageZoomModal, MediaControls
```

## Notificaciones push (Producto 4)

- `@react-native-firebase/app` + `@react-native-firebase/messaging` (rnfirebase.io/messaging/usage), API modular.
- `app.json`: paquete `com.albertlp93.equipobasket`, `googleServicesFile` y permiso `POST_NOTIFICATIONS`.
- `App.js`: `setBackgroundMessageHandler`, permiso (Android 13+), `getToken` (se guarda en Firestore `dispositivos`),
  `onTokenRefresh`, `onMessage` (banner dentro de la app), `onNotificationOpenedApp` y `getInitialNotification`
  (abren la ficha del jugador).
- `src/notifications/messaging.native.js` / `messaging.web.js`: el módulo nativo solo existe en el móvil; en la web
  (CodeSandbox) se usa una versión vacía para que la app siga compilando.
- No funciona en Expo Go: se compila un APK con `npx eas-cli build --platform android --profile preview`.

## Datos: Firebase JS SDK

`@react-native-firebase` solo funciona en compilaciones nativas (Android/iOS), no en navegador, Expo Go ni CodeSandbox.
Por eso la lectura de Firestore sigue con el SDK JavaScript modular del Producto 3 (funciona en todas las plataformas)
y rnfirebase se usa solo para Cloud Messaging, como pide el enunciado.
