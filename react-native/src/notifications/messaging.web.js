/**
 * Versión web (CodeSandbox / `expo start --web`): @react-native-firebase es solo nativo,
 * así que aquí se exportan funciones vacías con la misma firma para que la app compile
 * y las 3 pantallas del Producto 3 sigan funcionando en el navegador.
 * Las notificaciones web del proyecto las cubre la app Angular.
 */
export const pushDisponible = false;
export const messaging = null;
export const AuthorizationStatus = { NOT_DETERMINED: -1, DENIED: 0, AUTHORIZED: 1, PROVISIONAL: 2, EPHEMERAL: 3 };

const sinSuscripcion = () => () => {};
export const getInitialNotification = async () => null;
export const getToken = async () => null;
export const onMessage = sinSuscripcion;
export const onNotificationOpenedApp = sinSuscripcion;
export const onTokenRefresh = sinSuscripcion;
export const requestPermission = async () => AuthorizationStatus.DENIED;
export const setBackgroundMessageHandler = () => {};
