import { collection, doc, getDoc, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '../config/firebase';

/** Nombre de la colección de jugadores en Firestore (la misma que en el Producto 2). */
export const PLAYERS_COLLECTION = 'players';

/**
 * Lee una sola vez todos los jugadores ordenados por dorsal.
 * Es el equivalente en Firestore del método `once('value')` de Realtime Database.
 * @returns {Promise<Array<object>>} jugadores con su `id` de documento.
 */
export async function getPlayers() {
  const snapshot = await getDocs(query(collection(db, PLAYERS_COLLECTION), orderBy('dorsal')));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * Lee un jugador por el id de su documento.
 * @returns {Promise<object|null>} el jugador o `null` si no existe.
 */
export async function getPlayer(id) {
  const snapshot = await getDoc(doc(db, PLAYERS_COLLECTION, id));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}
