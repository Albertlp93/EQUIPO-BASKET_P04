import { Component } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import PlayerCard from '../components/PlayerCard';
import { RUTAS } from '../navigation/headerOptions';
import { getPlayers } from '../services/players';
import { colors } from '../theme/colors';

/** Jugadores que se añaden a la lista cada vez que se llega al final (listado infinito). */
const TAMANO_PAGINA = 6;

/**
 * Pantalla Inicio. Tiene las dos zonas del mockup: el título superior y el listado infinito (FlatList).
 * Es un componente de clase para usar componentDidMount, como pide el enunciado:
 * al montarse lee una vez de Firestore todo el array de jugadores.
 */
export default class InicioScreen extends Component {
  state = {
    jugadores: [],
    visibles: TAMANO_PAGINA,
    cargando: true,
    refrescando: false,
    error: null,
  };

  componentDidMount() {
    this.cargarJugadores();
  }

  cargarJugadores = async () => {
    try {
      const jugadores = await getPlayers();
      // Comprobación pedida por el enunciado: la llamada devuelve el array completo.
      console.log(`[Inicio] Firestore devolvió ${jugadores.length} jugadores`, jugadores);
      this.setState({ jugadores, visibles: TAMANO_PAGINA, error: null });
    } catch (error) {
      console.error('[Inicio] Error al leer Firestore', error);
      this.setState({ error: 'No se han podido cargar los jugadores. Revisa la conexión.' });
    } finally {
      this.setState({ cargando: false, refrescando: false });
    }
  };

  refrescar = () => {
    this.setState({ refrescando: true }, this.cargarJugadores);
  };

  /** Al llegar al final de la lista se muestran los siguientes jugadores. */
  cargarMas = () => {
    this.setState(({ visibles, jugadores }) => ({
      visibles: Math.min(visibles + TAMANO_PAGINA, jugadores.length),
    }));
  };

  abrirDetalle = (jugador) => {
    this.props.navigation.navigate(RUTAS.detalle, { id: jugador.id, nombre: jugador.nombre });
  };

  renderCabecera = () => (
    <View style={styles.titulo}>
      <Text style={styles.tituloTexto}>Plantilla</Text>
      <Text style={styles.subtitulo}>
        {this.state.jugadores.length} jugadores · toca uno para ver su ficha
      </Text>
    </View>
  );

  renderPie = () => {
    const { visibles, jugadores } = this.state;
    if (visibles < jugadores.length) {
      return <ActivityIndicator style={styles.pie} color={colors.acento} />;
    }
    return jugadores.length ? <Text style={[styles.pie, styles.textoSuave]}>No hay más jugadores</Text> : null;
  };

  render() {
    const { jugadores, visibles, cargando, refrescando, error } = this.state;

    if (cargando) {
      return (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color={colors.acento} />
          <Text style={styles.textoSuave}>Cargando jugadores…</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.centro}>
          <Text style={styles.error}>{error}</Text>
          <Pressable style={styles.botonReintentar} onPress={this.refrescar}>
            <Text style={styles.botonTexto}>Reintentar</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <FlatList
        data={jugadores.slice(0, visibles)}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <PlayerCard player={item} onPress={() => this.abrirDetalle(item)} />}
        ListHeaderComponent={this.renderCabecera}
        ListFooterComponent={this.renderPie}
        ListEmptyComponent={<Text style={[styles.pie, styles.textoSuave]}>No hay jugadores en la base de datos</Text>}
        onEndReached={this.cargarMas}
        onEndReachedThreshold={0.5}
        refreshControl={<RefreshControl refreshing={refrescando} onRefresh={this.refrescar} colors={[colors.acento]} />}
        contentContainerStyle={styles.lista}
      />
    );
  }
}

const styles = StyleSheet.create({
  lista: { paddingBottom: 24, width: '100%', maxWidth: 720, alignSelf: 'center' },
  titulo: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 12 },
  tituloTexto: { fontSize: 26, fontWeight: '800', color: colors.texto },
  subtitulo: { fontSize: 14, color: colors.textoSuave, marginTop: 4 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  textoSuave: { color: colors.textoSuave, textAlign: 'center' },
  error: { color: colors.rojo, textAlign: 'center', fontSize: 16 },
  pie: { paddingVertical: 16 },
  botonReintentar: { backgroundColor: colors.acento, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  botonTexto: { color: colors.headerTexto, fontWeight: '700' },
});
