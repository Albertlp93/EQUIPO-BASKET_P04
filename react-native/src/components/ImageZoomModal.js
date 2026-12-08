import { useRef, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { colors } from '../theme/colors';

const ZOOM_MIN = 1;
const ZOOM_MAX = 3;
const DOBLE_TOQUE_MS = 300;

/**
 * Foto a pantalla completa con zoom (1x a 3x).
 * Se amplía con los botones + y − o con doble toque; con zoom se desplaza arrastrando.
 * Funciona igual en móvil y en web (CodeSandbox).
 */
export default function ImageZoomModal({ visible, uri, titulo, onClose }) {
  const { width, height } = useWindowDimensions();
  const [zoom, setZoom] = useState(ZOOM_MIN);
  const ultimoToque = useRef(0);

  const lado = Math.min(width, height * 0.7);
  const cambiarZoom = (delta) => setZoom((z) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z + delta)));

  const alTocar = () => {
    const ahora = Date.now();
    if (ahora - ultimoToque.current < DOBLE_TOQUE_MS) {
      setZoom((z) => (z >= ZOOM_MAX ? ZOOM_MIN : z + 1));
    }
    ultimoToque.current = ahora;
  };

  const cerrar = () => {
    setZoom(ZOOM_MIN);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={cerrar}>
      <View style={styles.fondo}>
        <View style={styles.barra}>
          <Text style={styles.titulo} numberOfLines={1}>{titulo}</Text>
          <Pressable onPress={cerrar} accessibilityLabel="Cerrar foto" style={styles.boton}>
            <Text style={styles.botonTexto}>✕</Text>
          </Pressable>
        </View>

        <ScrollView horizontal contentContainerStyle={styles.centrado} style={styles.zona}>
          <ScrollView contentContainerStyle={styles.centrado}>
            <Pressable onPress={alTocar} accessibilityLabel="Doble toque para ampliar">
              <Image
                source={{ uri }}
                style={{ width: lado * zoom, height: lado * zoom }}
                resizeMode="contain"
              />
            </Pressable>
          </ScrollView>
        </ScrollView>

        <View style={styles.controles}>
          <Pressable onPress={() => cambiarZoom(-1)} disabled={zoom <= ZOOM_MIN} style={[styles.boton, zoom <= ZOOM_MIN && styles.desactivado]} accessibilityLabel="Reducir zoom">
            <Text style={styles.botonTexto}>−</Text>
          </Pressable>
          <Text style={styles.nivel}>{zoom}x</Text>
          <Pressable onPress={() => cambiarZoom(1)} disabled={zoom >= ZOOM_MAX} style={[styles.boton, zoom >= ZOOM_MAX && styles.desactivado]} accessibilityLabel="Aumentar zoom">
            <Text style={styles.botonTexto}>+</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: '#140d2e' },
  barra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  titulo: { color: colors.headerTexto, fontSize: 18, fontWeight: '700', flex: 1 },
  zona: { flex: 1 },
  centrado: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  controles: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, padding: 20 },
  boton: {
    width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.acento,
  },
  desactivado: { opacity: 0.4 },
  botonTexto: { color: colors.headerTexto, fontSize: 22, fontWeight: '700' },
  nivel: { color: colors.headerTexto, fontSize: 18, fontWeight: '700', minWidth: 40, textAlign: 'center' },
});
