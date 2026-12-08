import { Platform } from 'react-native';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

/** Colección donde la Cloud Function busca a quién enviar (la misma que usa la app Angular). */
export const DISPOSITIVOS_COLLECTION = 'dispositivos';

/**
 * Guarda (o refresca) el token FCM de este móvil en Firestore.
 * El id del documento es el propio token: así no se duplica si se registra varias veces.
 */
export async function guardarToken(token) {
  await setDoc(doc(db, DISPOSITIVOS_COLLECTION, token), {
    token,
    plataforma: Platform.OS,
    actualizado: serverTimestamp(),
  });
}
