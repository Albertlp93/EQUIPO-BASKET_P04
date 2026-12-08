import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';

/** Nombres de las pantallas del Stack, para no repetir cadenas. */
export const RUTAS = {
  inicio: 'Inicio',
  detalle: 'Detalle',
  multimedia: 'Multimedia',
};

/** Botón de la cabecera que vuelve a la pantalla inicial vaciando la pila de navegación. */
function BotonInicio({ navigation }) {
  return (
    <Pressable
      onPress={() => navigation.popToTop()}
      accessibilityRole="button"
      accessibilityLabel="Volver al inicio"
      style={({ pressed }) => [styles.boton, pressed && styles.pulsado]}
    >
      <Text style={styles.texto}>⌂ Inicio</Text>
    </Pressable>
  );
}

/** Estilo común de la cabecera: título, colores de la paleta y flecha atrás (la pone el Stack). */
export const opcionesComunes = {
  headerStyle: { backgroundColor: colors.fondoHeader },
  headerTintColor: colors.headerTexto,
  headerTitleStyle: { fontWeight: '700' },
  headerTitleAlign: 'center',
  headerBackTitle: 'Atrás',
  contentStyle: { backgroundColor: colors.fondoPagina },
};

/** Opciones de las pantallas secundarias: añaden el botón Inicio a la derecha. */
export function opcionesConInicio({ navigation }) {
  return { headerRight: () => <BotonInicio navigation={navigation} /> };
}

const styles = StyleSheet.create({
  boton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.headerTextoSuave,
  },
  pulsado: { backgroundColor: colors.acentoOscuro },
  texto: { color: colors.headerTexto, fontWeight: '600' },
});
