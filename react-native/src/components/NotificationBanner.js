import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';

/** Tiempo que el aviso queda en pantalla si no se toca. */
const DURACION_MS = 6000;

/**
 * Aviso dentro de la app para las notificaciones que llegan con la app abierta.
 * Android no las muestra en la barra de notificaciones si la app está en primer plano,
 * así que `onMessage` las recibe en App.js y se pintan aquí.
 */
export default function NotificationBanner({ notificacion, onVer, onCerrar }) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!notificacion) {
      return undefined;
    }
    const temporizador = setTimeout(onCerrar, DURACION_MS);
    return () => clearTimeout(temporizador);
  }, [notificacion, onCerrar]);

  if (!notificacion) {
    return null;
  }

  return (
    <View style={[styles.contenedor, { top: insets.top + 8 }]} pointerEvents="box-none">
      <View style={styles.aviso} accessibilityRole="alert">
        <Text style={styles.icono}>🔔</Text>
        <View style={styles.textos}>
          <Text style={styles.titulo}>{notificacion.titulo}</Text>
          {!!notificacion.cuerpo && <Text style={styles.cuerpo}>{notificacion.cuerpo}</Text>}
        </View>
        {notificacion.playerId ? (
          <Pressable
            onPress={() => onVer(notificacion.playerId)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.boton, pressed && styles.pulsado]}
          >
            <Text style={styles.botonTexto}>Ver</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={onCerrar} accessibilityRole="button" accessibilityLabel="Cerrar aviso" hitSlop={8}>
          <Text style={styles.cerrar}>✕</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { position: 'absolute', left: 12, right: 12, alignItems: 'center', zIndex: 1000, elevation: 10 },
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
    maxWidth: 560,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: colors.acento,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 10,
  },
  icono: { fontSize: 20 },
  textos: { flex: 1 },
  titulo: { color: colors.headerTexto, fontWeight: '700', fontSize: 15 },
  cuerpo: { color: colors.headerTexto, fontSize: 13, marginTop: 2 },
  boton: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, borderWidth: 1, borderColor: colors.headerTexto },
  pulsado: { backgroundColor: colors.acentoOscuro },
  botonTexto: { color: colors.headerTexto, fontWeight: '700' },
  cerrar: { color: colors.headerTexto, fontSize: 16, paddingHorizontal: 4 },
});
