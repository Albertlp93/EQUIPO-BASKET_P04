/**
 * Firebase Cloud Messaging en Android/iOS con React Native Firebase (rnfirebase.io/messaging/usage).
 * API modular de @react-native-firebase/messaging v27.
 *
 * Metro elige este archivo en el móvil y `messaging.web.js` en el navegador (CodeSandbox),
 * porque el módulo nativo no existe en la web.
 */
import { getApp } from '@react-native-firebase/app';
import {
  AuthorizationStatus,
  getInitialNotification,
  getMessaging,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  requestPermission,
  setBackgroundMessageHandler,
} from '@react-native-firebase/messaging';

/** En el móvil sí hay notificaciones push. */
export const pushDisponible = true;

/** Instancia de Messaging de la app nativa (configurada con google-services.json). */
export const messaging = getMessaging(getApp());

export {
  AuthorizationStatus,
  getInitialNotification,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  requestPermission,
  setBackgroundMessageHandler,
};
