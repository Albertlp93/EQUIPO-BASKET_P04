import { useCallback, useEffect, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import { NavigationContainer, StackActions, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RUTAS, opcionesComunes, opcionesConInicio } from './src/navigation/headerOptions';
import InicioScreen from './src/screens/InicioScreen';
import DetalleScreen from './src/screens/DetalleScreen';
import MultimediaScreen from './src/screens/MultimediaScreen';
import NotificationBanner from './src/components/NotificationBanner';
import { guardarToken } from './src/services/dispositivos';
import {
  AuthorizationStatus,
  getInitialNotification,
  getToken,
  messaging,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  pushDisponible,
  requestPermission,
  setBackgroundMessageHandler,
} from './src/notifications/messaging';

const Stack = createNativeStackNavigator();
const navegacion = createNavigationContainerRef();

/**
 * Producto 4 · Mensajes con la app en segundo plano o cerrada.
 * Debe registrarse fuera de cualquier componente, lo antes posible (rnfirebase.io/messaging/usage).
 * Android ya pinta la notificación en la barra del sistema; aquí solo se deja constancia.
 */
if (pushDisponible) {
  setBackgroundMessageHandler(messaging, async (mensaje) => {
    console.log('[FCM] Mensaje en segundo plano', mensaje.messageId, mensaje.data);
  });
}

/**
 * Producto 4 · Permisos de notificación.
 * - Android 13+ (API 33): permiso de ejecución POST_NOTIFICATIONS (declarado también en app.json).
 * - iOS: requestPermission de Firebase Messaging.
 * @returns {Promise<boolean>} si el usuario ha concedido el permiso.
 */
async function pedirPermisoNotificaciones() {
  if (Platform.OS === 'android') {
    if (Platform.Version < 33) {
      return true; // Antes de Android 13 el permiso se concede al instalar.
    }
    const resultado = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
    return resultado === PermissionsAndroid.RESULTS.GRANTED;
  }
  const estado = await requestPermission(messaging);
  return estado === AuthorizationStatus.AUTHORIZED || estado === AuthorizationStatus.PROVISIONAL;
}

/** Datos que necesita el aviso a partir del RemoteMessage de FCM. */
function aAviso(mensaje) {
  return {
    titulo: mensaje.notification?.title ?? 'EQUIPO BASKET',
    cuerpo: mensaje.notification?.body ?? '',
    playerId: mensaje.data?.playerId,
  };
}

/**
 * Raíz de la app: Stack de navegación con las 3 ventanas (listado, detalle y multimedia)
 * y, desde el Producto 4, recepción de notificaciones push de Firebase Cloud Messaging.
 */
export default function App() {
  const [aviso, setAviso] = useState(null);

  /** Abre la ficha del jugador de la notificación (siempre una pantalla nueva, con los datos al día). */
  const abrirJugador = useCallback((playerId) => {
    setAviso(null);
    if (playerId && navegacion.isReady()) {
      navegacion.dispatch(StackActions.push(RUTAS.detalle, { id: playerId }));
    }
  }, []);

  const cerrarAviso = useCallback(() => setAviso(null), []);

  useEffect(() => {
    if (!pushDisponible) {
      return undefined;
    }

    // 1. Permiso + token FCM de este dispositivo, guardado en Firestore para la Cloud Function.
    (async () => {
      try {
        if (!(await pedirPermisoNotificaciones())) {
          console.log('[FCM] Permiso de notificaciones denegado');
          return;
        }
        const token = await getToken(messaging);
        console.log('[FCM] Token del dispositivo:', token);
        await guardarToken(token);
      } catch (error) {
        console.warn('[FCM] No se ha podido registrar el dispositivo', error);
      }
    })();

    // 2. Firebase puede renovar el token: se vuelve a guardar.
    const quitarRefresco = onTokenRefresh(messaging, (token) => guardarToken(token).catch(console.warn));

    // 3. Mensaje con la app abierta: Android no lo muestra, se pinta el aviso propio.
    const quitarPrimerPlano = onMessage(messaging, async (mensaje) => {
      console.log('[FCM] Mensaje en primer plano', mensaje.data);
      setAviso(aAviso(mensaje));
    });

    // 4. Se ha tocado la notificación con la app en segundo plano: abrir la ficha.
    const quitarAbierta = onNotificationOpenedApp(messaging, (mensaje) => abrirJugador(mensaje.data?.playerId));

    // 5. La app estaba cerrada y se ha abierto tocando la notificación.
    getInitialNotification(messaging).then((mensaje) => {
      if (mensaje) {
        setTimeout(() => abrirJugador(mensaje.data?.playerId), 500);
      }
    });

    return () => {
      quitarRefresco();
      quitarPrimerPlano();
      quitarAbierta();
    };
  }, [abrirJugador]);

  return (
    <SafeAreaProvider>
      <NavigationContainer ref={navegacion}>
        <StatusBar style="light" />
        <Stack.Navigator initialRouteName={RUTAS.inicio} screenOptions={opcionesComunes}>
          <Stack.Screen name={RUTAS.inicio} component={InicioScreen} options={{ title: 'EQUIPO BASKET' }} />
          <Stack.Screen
            name={RUTAS.detalle}
            component={DetalleScreen}
            options={(props) => ({ title: 'Ficha del jugador', ...opcionesConInicio(props) })}
          />
          <Stack.Screen
            name={RUTAS.multimedia}
            component={MultimediaScreen}
            options={(props) => ({ title: 'Vídeo', ...opcionesConInicio(props) })}
          />
        </Stack.Navigator>
      </NavigationContainer>
      <NotificationBanner notificacion={aviso} onVer={abrirJugador} onCerrar={cerrarAviso} />
    </SafeAreaProvider>
  );
}
