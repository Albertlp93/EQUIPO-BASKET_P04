/**
 * Cloud Functions de EQUIPO BASKET (Producto 4).
 *
 * Cuando se crea o se actualiza un documento de la colección `players` de Firestore,
 * se envía una notificación push (Firebase Cloud Messaging) a todos los dispositivos
 * registrados en la colección `dispositivos`: navegadores con la app Angular y móviles
 * Android con la app React Native.
 *
 * Equivalencias con el enunciado (eventos de Realtime Database → Cloud Firestore, 2.ª generación):
 *   onWrite()  → onDocumentCreated   (alta de un jugador)
 *   onUpdate() → onDocumentUpdated   (modificación de un jugador)
 */
const { setGlobalOptions } = require('firebase-functions/v2');
const { onDocumentCreated, onDocumentUpdated } = require('firebase-functions/v2/firestore');
const logger = require('firebase-functions/logger');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
const { mensajeAlta, mensajeCambio, aMulticast, tokensCaducados } = require('./src/mensajes');

initializeApp();

// Firestore está en la multirregión nam5: las funciones van a us-central1, dentro de ella.
// maxInstances limita el gasto en caso de una avalancha de escrituras.
setGlobalOptions({ region: 'us-central1', maxInstances: 5 });

const COLECCION_DISPOSITIVOS = 'dispositivos';

/** Alta: se notifica el nuevo jugador. */
exports.notificarNuevoJugador = onDocumentCreated('players/{playerId}', async (event) => {
  const snapshot = event.data;
  if (!snapshot) {
    return;
  }
  await enviarATodos(mensajeAlta(event.params.playerId, snapshot.data()));
});

/** Modificación: se notifica qué campos han cambiado. */
exports.notificarJugadorActualizado = onDocumentUpdated('players/{playerId}', async (event) => {
  if (!event.data) {
    return;
  }
  const mensaje = mensajeCambio(event.params.playerId, event.data.before.data(), event.data.after.data());
  if (!mensaje) {
    logger.info('Escritura sin cambios, no se notifica', { playerId: event.params.playerId });
    return;
  }
  await enviarATodos(mensaje);
});

/**
 * Lee los tokens registrados, envía el mensaje a todos (lotes de 500, el máximo de FCM)
 * y borra los tokens que FCM indica que ya no existen.
 */
async function enviarATodos(mensaje) {
  const db = getFirestore();
  const snap = await db.collection(COLECCION_DISPOSITIVOS).get();
  const tokens = snap.docs.map((d) => d.id);
  if (tokens.length === 0) {
    logger.info('No hay dispositivos registrados', mensaje.datos);
    return;
  }

  let enviados = 0;
  const caducados = [];
  for (let i = 0; i < tokens.length; i += 500) {
    const lote = tokens.slice(i, i + 500);
    const respuesta = await getMessaging().sendEachForMulticast(aMulticast(mensaje, lote));
    enviados += respuesta.successCount;
    caducados.push(...tokensCaducados(lote, respuesta));
    respuesta.responses.forEach((r, j) => {
      if (!r.success) {
        logger.warn('Fallo al enviar', { token: lote[j].slice(0, 12), codigo: r.error?.code });
      }
    });
  }

  if (caducados.length > 0) {
    const batch = db.batch();
    caducados.forEach((t) => batch.delete(db.collection(COLECCION_DISPOSITIVOS).doc(t)));
    await batch.commit();
  }

  logger.info('Notificación enviada', { ...mensaje.datos, dispositivos: tokens.length, enviados, borrados: caducados.length });
}
