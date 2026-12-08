import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

/**
 * Configuración de la app web registrada en Firebase (proyecto equipo-basket-p02, el mismo del Producto 2).
 * Estos valores no son secretos: identifican el proyecto. La seguridad la dan las reglas de Firestore.
 */
const firebaseConfig = {
  apiKey: 'AIzaSyB7mPdUjkUXOphTTOOvC53bykESfFfnPuo',
  authDomain: 'equipo-basket-p02.firebaseapp.com',
  projectId: 'equipo-basket-p02',
  storageBucket: 'equipo-basket-p02.firebasestorage.app',
  messagingSenderId: '151972256967',
  appId: '1:151972256967:web:15a606aa7fe64c673db2e2',
};

// initializeApp crea la conexión con Firebase. Con la recarga en caliente de Expo el módulo
// puede evaluarse dos veces, así que se reutiliza la app si ya existe.
export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

/** Instancia de Cloud Firestore, donde está la colección `players`. */
export const db = getFirestore(app);
