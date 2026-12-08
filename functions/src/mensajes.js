/**
 * Construcción de las notificaciones (funciones puras, sin Firebase: se prueban con `node --test`).
 */

/** Campos de un jugador con su nombre legible, en el orden del formulario de la app Angular. */
const ETIQUETAS = {
  nombre: 'nombre',
  apellidos: 'apellidos',
  posicion: 'posición',
  dorsal: 'dorsal',
  edad: 'edad',
  altura: 'altura',
  peso: 'peso',
  nacionalidad: 'nacionalidad',
  puntosPorPartido: 'puntos por partido',
  fotoUrl: 'foto',
  videoUrl: 'vídeo',
  infoUrl: 'enlace de información',
  biografia: 'biografía',
};

/** "Stephen Curry" o, si faltan datos, "Un jugador". */
function nombreCompleto(jugador) {
  const texto = [jugador?.nombre, jugador?.apellidos].filter(Boolean).join(' ').trim();
  return texto || 'Un jugador';
}

/** Lista de campos que cambian entre dos versiones del documento (comparación por valor). */
function camposCambiados(antes = {}, despues = {}) {
  const claves = new Set([...Object.keys(antes), ...Object.keys(despues)]);
  return [...claves]
    .filter((clave) => JSON.stringify(antes[clave]) !== JSON.stringify(despues[clave]))
    .sort((a, b) => ordenCampo(a) - ordenCampo(b));
}

function ordenCampo(clave) {
  const posicion = Object.keys(ETIQUETAS).indexOf(clave);
  return posicion === -1 ? Number.MAX_SAFE_INTEGER : posicion;
}

/** Imagen grande de la notificación: solo si es una URL https (FCM rechaza otras). */
function imagen(jugador) {
  return typeof jugador?.fotoUrl === 'string' && jugador.fotoUrl.startsWith('https://') ? jugador.fotoUrl : undefined;
}

/**
 * Mensaje para un jugador nuevo.
 * @returns {{titulo: string, cuerpo: string, imagen?: string, datos: Record<string, string>}}
 */
function mensajeAlta(id, jugador) {
  const detalle = [jugador?.posicion, jugador?.dorsal !== undefined ? `dorsal ${jugador.dorsal}` : null]
    .filter((v) => v !== null && v !== undefined && v !== '')
    .join(', ');
  return {
    titulo: 'Nuevo jugador en EQUIPO BASKET',
    cuerpo: detalle ? `${nombreCompleto(jugador)} (${detalle}) se ha unido a la plantilla.` : `${nombreCompleto(jugador)} se ha unido a la plantilla.`,
    imagen: imagen(jugador),
    datos: { tipo: 'alta', playerId: id },
  };
}

/**
 * Mensaje para un jugador actualizado, o `null` si no ha cambiado ningún campo
 * (Firestore también lanza el evento cuando se reescribe el documento con los mismos datos).
 */
function mensajeCambio(id, antes, despues) {
  const campos = camposCambiados(antes, despues);
  if (campos.length === 0) {
    return null;
  }
  const legibles = campos.map((c) => ETIQUETAS[c] ?? c);
  const lista = legibles.length > 4 ? `${legibles.slice(0, 4).join(', ')} y ${legibles.length - 4} más` : legibles.join(', ');
  return {
    titulo: 'Jugador actualizado',
    cuerpo: `${nombreCompleto(despues)}: ha cambiado ${lista}.`,
    imagen: imagen(despues),
    datos: { tipo: 'cambio', playerId: id, campos: campos.join(',') },
  };
}

/**
 * Convierte el mensaje en el formato de `sendEachForMulticast` del Admin SDK.
 * Bloque `notification` común + ajustes de Android (prioridad alta) y web (icono y etiqueta para agrupar).
 */
function aMulticast(mensaje, tokens) {
  return {
    tokens,
    notification: { title: mensaje.titulo, body: mensaje.cuerpo, ...(mensaje.imagen ? { imageUrl: mensaje.imagen } : {}) },
    data: mensaje.datos,
    android: {
      priority: 'high',
      notification: { tag: `jugador-${mensaje.datos.playerId}`, color: '#6a3df0' },
    },
    webpush: {
      notification: { icon: '/favicon.ico', badge: '/favicon.ico', tag: `jugador-${mensaje.datos.playerId}` },
    },
  };
}

/** Códigos de error de FCM que significan que el token ya no sirve y hay que borrarlo. */
const ERRORES_TOKEN_CADUCADO = new Set([
  'messaging/registration-token-not-registered',
  'messaging/invalid-registration-token',
]);

/** Tokens que han fallado con un error de token caducado o inválido. */
function tokensCaducados(tokens, respuesta) {
  return respuesta.responses
    .map((r, i) => (!r.success && ERRORES_TOKEN_CADUCADO.has(r.error?.code) ? tokens[i] : null))
    .filter(Boolean);
}

module.exports = { nombreCompleto, camposCambiados, mensajeAlta, mensajeCambio, aMulticast, tokensCaducados };
