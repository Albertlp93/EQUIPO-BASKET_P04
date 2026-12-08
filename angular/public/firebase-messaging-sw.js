/*
 * Service worker de Firebase Cloud Messaging (Producto 4).
 *
 * Recibe las notificaciones push cuando la pestaña de EQUIPO BASKET está en segundo plano
 * o cerrada, y las muestra con la API de notificaciones del sistema.
 * Con la pestaña visible, el mensaje lo recibe `onMessage` en NotificationsService y se ve como aviso.
 *
 * Un service worker no pasa por el compilador de Angular: se carga la versión "compat" del SDK
 * desde el CDN de Google (misma versión que el paquete `firebase` de package.json).
 */
// Al pulsar la notificación se abre (o se enfoca) la app con la ficha del jugador.
// Se registra ANTES de cargar el SDK: el manejador interno de FCM corta la propagación del evento.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const datos = event.notification.data?.FCM_MSG?.data ?? {};
  const url = new URL('/', self.location.origin);
  if (datos.playerId) {
    url.searchParams.set('jugador', datos.playerId);
  }
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ventanas) => {
      const abierta = ventanas.find((v) => new URL(v.url).origin === self.location.origin);
      if (abierta) {
        abierta.postMessage({ tipo: 'abrir-jugador', playerId: datos.playerId });
        return abierta.focus();
      }
      return clients.openWindow(url.href);
    }),
  );
});

importScripts('https://www.gstatic.com/firebasejs/12.19.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/12.19.0/firebase-messaging-compat.js');

// Misma configuración que src/environments/environment.ts (son identificadores públicos).
firebase.initializeApp({
  apiKey: 'AIzaSyB7mPdUjkUXOphTTOOvC53bykESfFfnPuo',
  authDomain: 'equipo-basket-p02.firebaseapp.com',
  projectId: 'equipo-basket-p02',
  storageBucket: 'equipo-basket-p02.firebasestorage.app',
  messagingSenderId: '151972256967',
  appId: '1:151972256967:web:15a606aa7fe64c673db2e2',
});

// Al iniciarse, el SDK muestra solo las notificaciones que traen bloque `notification`
// (las que envía nuestra Cloud Function). Aquí solo se deja constancia en la consola.
const messaging = firebase.messaging();
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw] Mensaje en segundo plano', payload);
});
