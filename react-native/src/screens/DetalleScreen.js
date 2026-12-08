import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import ImageZoomModal from '../components/ImageZoomModal';
import { RUTAS } from '../navigation/headerOptions';
import { getPlayer } from '../services/players';
import { colors } from '../theme/colors';

/** Fila "etiqueta: valor" de la ficha. */
function Dato({ etiqueta, valor }) {
  return (
    <View style={styles.dato}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <Text style={styles.valor}>{valor}</Text>
    </View>
  );
}

/**
 * Pantalla Detalle: recibe el id del jugador y lee de Firestore todos sus campos.
 * La foto se puede tocar para verla ampliada con zoom.
 */
export default function DetalleScreen({ route, navigation }) {
  const { id } = route.params;
  const [jugador, setJugador] = useState(null);
  const [estado, setEstado] = useState('cargando'); // cargando | ok | no-existe | error
  const [zoomVisible, setZoomVisible] = useState(false);

  useEffect(() => {
    let activo = true;
    getPlayer(id)
      .then((datos) => {
        if (!activo) return;
        setJugador(datos);
        setEstado(datos ? 'ok' : 'no-existe');
        if (datos) navigation.setOptions({ title: `${datos.nombre} ${datos.apellidos}` });
      })
      .catch((error) => {
        console.error('[Detalle] Error al leer Firestore', error);
        if (activo) setEstado('error');
      });
    return () => {
      activo = false;
    };
  }, [id, navigation]);

  if (estado === 'cargando') {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={colors.acento} />
      </View>
    );
  }
  if (estado !== 'ok') {
    return (
      <View style={styles.centro}>
        <Text style={styles.error}>
          {estado === 'no-existe' ? 'Este jugador ya no existe.' : 'No se ha podido cargar el jugador.'}
        </Text>
      </View>
    );
  }

  const nombreCompleto = `${jugador.nombre} ${jugador.apellidos}`;

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Pressable
        onPress={() => jugador.fotoUrl && setZoomVisible(true)}
        accessibilityRole="imagebutton"
        accessibilityLabel={`Ampliar foto de ${nombreCompleto}`}
        style={styles.fotoMarco}
      >
        {jugador.fotoUrl ? (
          <Image source={{ uri: jugador.fotoUrl }} style={styles.foto} resizeMode="cover" />
        ) : (
          <View style={[styles.foto, styles.sinFoto]}>
            <Text style={styles.etiqueta}>Sin foto</Text>
          </View>
        )}
        {jugador.fotoUrl ? <Text style={styles.pista}>🔍 Toca para ampliar</Text> : null}
      </Pressable>

      <Text style={styles.nombre}>{nombreCompleto}</Text>
      <Text style={styles.subtitulo}>
        #{jugador.dorsal} · {jugador.posicion}
      </Text>

      <View style={styles.tarjeta}>
        <Dato etiqueta="Nombre" valor={jugador.nombre} />
        <Dato etiqueta="Apellidos" valor={jugador.apellidos} />
        <Dato etiqueta="Posición" valor={jugador.posicion} />
        <Dato etiqueta="Dorsal" valor={jugador.dorsal} />
        <Dato etiqueta="Edad" valor={`${jugador.edad} años`} />
        <Dato etiqueta="Altura" valor={`${jugador.altura} cm`} />
        <Dato etiqueta="Peso" valor={`${jugador.peso} kg`} />
        <Dato etiqueta="Nacionalidad" valor={jugador.nacionalidad} />
        <Dato etiqueta="Puntos por partido" valor={jugador.puntosPorPartido} />
      </View>

      <View style={styles.tarjeta}>
        <Text style={styles.etiqueta}>Biografía</Text>
        <Text style={styles.bio}>{jugador.biografia}</Text>
      </View>

      <View style={styles.acciones}>
        <Pressable
          style={({ pressed }) => [styles.boton, pressed && styles.pulsado, !jugador.videoUrl && styles.desactivado]}
          disabled={!jugador.videoUrl}
          onPress={() => navigation.navigate(RUTAS.multimedia, { id: jugador.id })}
          accessibilityRole="button"
        >
          <Text style={styles.botonTexto}>▶ Ver vídeo</Text>
        </Pressable>
        {jugador.infoUrl ? (
          <Pressable
            style={({ pressed }) => [styles.boton, styles.botonSecundario, pressed && styles.pulsado]}
            onPress={() => Linking.openURL(jugador.infoUrl)}
            accessibilityRole="link"
          >
            <Text style={[styles.botonTexto, styles.botonSecundarioTexto]}>Más información ↗</Text>
          </Pressable>
        ) : null}
      </View>

      <ImageZoomModal
        visible={zoomVisible}
        uri={jugador.fotoUrl}
        titulo={nombreCompleto}
        onClose={() => setZoomVisible(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 16, paddingBottom: 32, width: '100%', maxWidth: 640, alignSelf: 'center' },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  error: { color: colors.rojo, fontSize: 16, textAlign: 'center' },
  fotoMarco: { alignSelf: 'center', alignItems: 'center' },
  foto: { width: 220, height: 220, borderRadius: 16, backgroundColor: colors.fondoElevado },
  sinFoto: { alignItems: 'center', justifyContent: 'center' },
  pista: { color: colors.textoSuave, fontSize: 13, marginTop: 6 },
  nombre: { fontSize: 26, fontWeight: '800', color: colors.texto, textAlign: 'center', marginTop: 12 },
  subtitulo: { fontSize: 16, color: colors.acento, fontWeight: '700', textAlign: 'center', marginBottom: 16 },
  tarjeta: {
    backgroundColor: colors.fondoTarjeta, borderColor: colors.borde, borderWidth: 1,
    borderRadius: 14, padding: 14, marginBottom: 12,
  },
  dato: {
    flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borde,
  },
  etiqueta: { color: colors.textoSuave, fontSize: 14, fontWeight: '600' },
  valor: { color: colors.texto, fontSize: 15, fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 12 },
  bio: { color: colors.texto, fontSize: 15, lineHeight: 22, marginTop: 6 },
  acciones: { gap: 10, marginTop: 4 },
  boton: { backgroundColor: colors.acento, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  pulsado: { backgroundColor: colors.acentoOscuro },
  desactivado: { opacity: 0.4 },
  botonTexto: { color: colors.headerTexto, fontSize: 16, fontWeight: '700' },
  botonSecundario: { backgroundColor: colors.fondoTarjeta, borderWidth: 1, borderColor: colors.acento },
  botonSecundarioTexto: { color: colors.acento },
});
