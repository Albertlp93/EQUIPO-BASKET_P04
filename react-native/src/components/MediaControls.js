import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

/** Botón redondo del reproductor con icono y texto debajo. */
function BotonControl({ icono, texto, onPress, activo = false }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={texto}
      style={({ pressed }) => [styles.control, (pressed || activo) && styles.controlActivo]}
    >
      <Text style={styles.icono}>{icono}</Text>
      <Text style={styles.textoControl}>{texto}</Text>
    </Pressable>
  );
}

/**
 * Botonera del reproductor (7 zonas de interacción):
 * reproducir/pausa, reiniciar, retroceder 10 s, avanzar 10 s, silenciar, velocidad y pantalla completa.
 */
export default function MediaControls({
  reproduciendo,
  silenciado,
  velocidad,
  onPlayPause,
  onReiniciar,
  onRetroceder,
  onAvanzar,
  onSilenciar,
  onVelocidad,
  onPantallaCompleta,
}) {
  return (
    <View style={styles.contenedor}>
      <View style={styles.fila}>
        <BotonControl icono="⏮" texto="Reiniciar" onPress={onReiniciar} />
        <BotonControl icono="⏪" texto="-10 s" onPress={onRetroceder} />
        <Pressable
          onPress={onPlayPause}
          accessibilityRole="button"
          accessibilityLabel={reproduciendo ? 'Pausar' : 'Reproducir'}
          style={({ pressed }) => [styles.principal, pressed && styles.principalPulsado]}
        >
          <Text style={styles.iconoPrincipal}>{reproduciendo ? '⏸' : '▶'}</Text>
        </Pressable>
        <BotonControl icono="⏩" texto="+10 s" onPress={onAvanzar} />
      </View>
      <View style={styles.fila}>
        <BotonControl icono={silenciado ? '🔇' : '🔊'} texto={silenciado ? 'Activar sonido' : 'Silenciar'} onPress={onSilenciar} activo={silenciado} />
        <BotonControl icono={`${velocidad}x`} texto="Velocidad" onPress={onVelocidad} activo={velocidad !== 1} />
        <BotonControl icono="⛶" texto="Pantalla completa" onPress={onPantallaCompleta} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 14, marginTop: 16 },
  fila: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  control: {
    minWidth: 64, paddingVertical: 8, paddingHorizontal: 6, borderRadius: 12, alignItems: 'center',
    backgroundColor: colors.fondoTarjeta, borderWidth: 1, borderColor: colors.borde,
  },
  controlActivo: { backgroundColor: colors.fondoElevado, borderColor: colors.acento },
  icono: { fontSize: 20, color: colors.texto, fontWeight: '700' },
  textoControl: { fontSize: 11, color: colors.textoSuave, marginTop: 2, textAlign: 'center' },
  principal: {
    width: 68, height: 68, borderRadius: 34, backgroundColor: colors.acento,
    alignItems: 'center', justifyContent: 'center',
  },
  principalPulsado: { backgroundColor: colors.acentoOscuro },
  iconoPrincipal: { fontSize: 28, color: colors.headerTexto },
});
