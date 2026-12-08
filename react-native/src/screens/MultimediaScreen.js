import { useEvent } from 'expo';
import { VideoView, useVideoPlayer } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import MediaControls from '../components/MediaControls';
import { getPlayer } from '../services/players';
import { colors } from '../theme/colors';

const SALTO_SEGUNDOS = 10;
const VELOCIDADES = [1, 1.5, 2, 0.5];

/** Convierte segundos a "m:ss". */
function formatoTiempo(segundos = 0) {
  const s = Math.max(0, Math.floor(segundos));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Reproductor con el vídeo cuya URL viene de Firebase (Storage, guardada en Firestore). */
function Reproductor({ url }) {
  const videoRef = useRef(null);
  const { width } = useWindowDimensions();
  const [velocidad, setVelocidad] = useState(1);

  const player = useVideoPlayer(url, (p) => {
    p.loop = false;
    p.timeUpdateEventInterval = 0.25;
  });

  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { muted } = useEvent(player, 'mutedChange', { muted: player.muted });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const tiempo = useEvent(player, 'timeUpdate', { currentTime: 0 });

  const duracion = player.duration || 0;
  const actual = tiempo?.currentTime ?? 0;
  const progreso = duracion ? Math.min(1, actual / duracion) : 0;
  const ancho = Math.min(width - 32, 640);

  const cambiarVelocidad = () => {
    const siguiente = VELOCIDADES[(VELOCIDADES.indexOf(velocidad) + 1) % VELOCIDADES.length];
    player.playbackRate = siguiente;
    setVelocidad(siguiente);
  };

  /** Tocar la barra de progreso salta a ese punto del vídeo. */
  const saltarA = (evento) => {
    if (!duracion) return;
    const x = evento.nativeEvent.locationX;
    player.currentTime = Math.max(0, Math.min(duracion, (x / ancho) * duracion));
  };

  return (
    <View style={styles.reproductor}>
      <VideoView
        ref={videoRef}
        player={player}
        style={{ width: ancho, height: (ancho * 9) / 16 }}
        contentFit="contain"
        nativeControls={false}
        fullscreenOptions={{ enable: true }}
      />
      {status === 'loading' ? <ActivityIndicator style={styles.cargandoVideo} color={colors.acento} /> : null}
      {status === 'error' ? <Text style={styles.error}>No se ha podido cargar el vídeo.</Text> : null}

      <Pressable onPress={saltarA} style={[styles.barra, { width: ancho }]} accessibilityLabel="Barra de progreso">
        <View style={[styles.barraRelleno, { width: `${progreso * 100}%` }]} />
      </Pressable>
      <View style={[styles.tiempos, { width: ancho }]}>
        <Text style={styles.tiempo}>{formatoTiempo(actual)}</Text>
        <Text style={styles.tiempo}>{formatoTiempo(duracion)}</Text>
      </View>

      <MediaControls
        reproduciendo={isPlaying}
        silenciado={muted}
        velocidad={velocidad}
        onPlayPause={() => (isPlaying ? player.pause() : player.play())}
        onReiniciar={() => {
          player.currentTime = 0;
          player.play();
        }}
        onRetroceder={() => player.seekBy(-SALTO_SEGUNDOS)}
        onAvanzar={() => player.seekBy(SALTO_SEGUNDOS)}
        onSilenciar={() => {
          player.muted = !player.muted;
        }}
        onVelocidad={cambiarVelocidad}
        onPantallaCompleta={() => videoRef.current?.enterFullscreen()}
      />
    </View>
  );
}

/**
 * Pantalla Multimedia: lee el jugador de Firestore por su id y reproduce su vídeo (`videoUrl`).
 */
export default function MultimediaScreen({ route, navigation }) {
  const { id } = route.params;
  const [jugador, setJugador] = useState(null);
  const [estado, setEstado] = useState('cargando');

  useEffect(() => {
    let activo = true;
    getPlayer(id)
      .then((datos) => {
        if (!activo) return;
        setJugador(datos);
        setEstado(datos?.videoUrl ? 'ok' : 'sin-video');
        if (datos) navigation.setOptions({ title: `Vídeo · ${datos.nombre} ${datos.apellidos}` });
      })
      .catch((error) => {
        console.error('[Multimedia] Error al leer Firestore', error);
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
          {estado === 'sin-video' ? 'Este jugador no tiene vídeo.' : 'No se ha podido cargar el vídeo.'}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.pantalla}>
      <Text style={styles.titulo}>
        {jugador.nombre} {jugador.apellidos}
      </Text>
      <Text style={styles.subtitulo}>
        #{jugador.dorsal} · {jugador.posicion}
      </Text>
      <Reproductor url={jugador.videoUrl} />
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, alignItems: 'center', padding: 16 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  titulo: { fontSize: 22, fontWeight: '800', color: colors.texto },
  subtitulo: { fontSize: 15, color: colors.acento, fontWeight: '700', marginBottom: 12 },
  reproductor: { alignItems: 'center' },
  cargandoVideo: { marginTop: 8 },
  error: { color: colors.rojo, fontSize: 16, textAlign: 'center', marginTop: 8 },
  barra: { height: 10, borderRadius: 5, backgroundColor: colors.borde, marginTop: 12, overflow: 'hidden' },
  barraRelleno: { height: '100%', backgroundColor: colors.acento },
  tiempos: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  tiempo: { color: colors.textoSuave, fontSize: 13, fontVariant: ['tabular-nums'] },
});
