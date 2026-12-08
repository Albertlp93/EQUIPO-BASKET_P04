# EQUIPO BASKET · App web (Producto 2 + notificaciones push del Producto 4)

Aplicación Angular 21 (standalone, Bootstrap 5.3) que gestiona la plantilla de un equipo de baloncesto.
Los datos se guardan en **Cloud Firestore** y las fotos y vídeos en **Firebase Storage**, con `@angular/fire`.

## Funcionalidades

- Listado de jugadores suscrito a Firestore en tiempo real: altas, cambios y bajas hechos desde la app
  o desde la consola de Firebase aparecen sin refrescar.
- Buscador por nombre y filtro por posición (pipe `playerFilter`).
- Icono de borrar en cada jugador (con confirmación); borra también sus archivos de Storage.
- Ficha del jugador en tiempo real (`docData`) con reproductor de vídeo propio y botón **Editar**.
- Botón **Nuevo** con formulario reactivo: campos obligatorios, rangos, dorsal único, subida de foto
  y vídeo desde el ordenador con barra de progreso y mensaje de guardado.

## Notificaciones push (Producto 4)

- Botón **Activar notificaciones** en la cabecera: pide permiso al navegador (`Notification.requestPermission`).
- `shared/services/notifications.service.ts`: registra `public/firebase-messaging-sw.js`, obtiene el token FCM con la
  clave VAPID (`environment.vapidKey`) y lo guarda en Firestore (`dispositivos/{token}`).
- Pestaña visible: `onMessage` muestra un aviso con botón «Ver ficha». Pestaña oculta o cerrada: el service worker
  muestra la notificación del sistema y, al pulsarla, abre la ficha del jugador.

## Puesta en marcha

```bash
npm install
npm start            # http://localhost:4200
npm test             # tests unitarios (Vitest)
npm run build
```

La configuración del proyecto Firebase está en `src/environments/environment.ts`.

## Base de datos

- Colección `players`: un documento por jugador con 13 campos (nombre, apellidos, posición, dorsal, edad,
  altura, peso, nacionalidad, puntos por partido, fotoUrl, videoUrl, infoUrl y biografía).
- Carga inicial: `node scripts/seed-firestore.mjs` sube los jugadores de `scripts/players.seed.json`
  y sus archivos de `public/assets` a Storage. Se puede repetir sin duplicar datos.
- Reglas: `firestore.rules` y `storage.rules`, en la raíz del repositorio.

## Estructura

```
src/app/
├─ components/       players (lista), detail (ficha), player-form (alta/edición), media (vídeo)
├─ shared/
│  ├─ services/      players.service (Firestore), media-storage.service (Storage), toast.service
│  ├─ validators/    dorsal único, tipo y tamaño de archivo
│  ├─ components/    header, footer, avatar, toast
│  ├─ models/ pipes/ styles/ icons/
└─ testing/          datos y dobles de Firebase para los tests
```
