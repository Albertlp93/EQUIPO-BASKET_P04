/**
 * Configuración de la app web registrada en Firebase (proyecto equipo-basket-p02).
 * Estos valores no son secretos: identifican el proyecto desde el navegador.
 * La seguridad la dan las reglas de Firestore y Storage (firestore.rules y storage.rules).
 */
export const environment = {
  firebase: {
    apiKey: 'AIzaSyB7mPdUjkUXOphTTOOvC53bykESfFfnPuo',
    authDomain: 'equipo-basket-p02.firebaseapp.com',
    projectId: 'equipo-basket-p02',
    storageBucket: 'equipo-basket-p02.firebasestorage.app',
    messagingSenderId: '151972256967',
    appId: '1:151972256967:web:15a606aa7fe64c673db2e2',
  },
  /**
   * Producto 4: clave pública VAPID para las notificaciones push web.
   * Se genera en Firebase > Configuración del proyecto > Cloud Messaging > Certificados push web.
   * Es pública (el navegador la necesita); la privada no sale nunca de Firebase.
   */
  vapidKey: 'BIT3GRLYj2YOiixb46tuAC-jeIcjdd8-yetyebeTckASWjszN5uzPUPYZ14B4W5_jJVK5NDDh9vr6EP_JBF8_us',
};
