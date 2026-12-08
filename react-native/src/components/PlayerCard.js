import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

/** Tarjeta de un jugador en el listado: foto, nombre, posición, dorsal y puntos por partido. */
export default function PlayerCard({ player, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver ficha de ${player.nombre} ${player.apellidos}`}
      style={({ pressed }) => [styles.tarjeta, pressed && styles.pulsada]}
    >
      {player.fotoUrl ? (
        <Image source={{ uri: player.fotoUrl }} style={styles.foto} />
      ) : (
        <View style={[styles.foto, styles.sinFoto]}>
          <Text style={styles.iniciales}>{player.nombre?.[0]}{player.apellidos?.[0]}</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.nombre} numberOfLines={1}>
          {player.nombre} {player.apellidos}
        </Text>
        <Text style={styles.secundario}>
          {player.posicion} · {player.nacionalidad}
        </Text>
        <Text style={styles.secundario}>{player.puntosPorPartido} pts/partido</Text>
      </View>
      <View style={styles.dorsal}>
        <Text style={styles.dorsalTexto}>#{player.dorsal}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.fondoTarjeta,
    borderColor: colors.borde,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  pulsada: { backgroundColor: colors.fondoElevado, borderColor: colors.bordeFuerte },
  foto: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.fondoElevado },
  sinFoto: { alignItems: 'center', justifyContent: 'center' },
  iniciales: { color: colors.acento, fontWeight: '700', fontSize: 20 },
  info: { flex: 1, marginLeft: 12 },
  nombre: { color: colors.texto, fontSize: 17, fontWeight: '700' },
  secundario: { color: colors.textoSuave, fontSize: 14, marginTop: 2 },
  dorsal: {
    minWidth: 52,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: colors.acento,
    alignItems: 'center',
  },
  dorsalTexto: { color: colors.headerTexto, fontWeight: '800', fontSize: 16 },
});
