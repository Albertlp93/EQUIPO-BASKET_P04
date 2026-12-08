const test = require('node:test');
const assert = require('node:assert/strict');
const { camposCambiados, mensajeAlta, mensajeCambio, aMulticast, tokensCaducados } = require('../src/mensajes');

const curry = {
  nombre: 'Stephen', apellidos: 'Curry', posicion: 'Base', dorsal: 30, edad: 37, altura: 188, peso: 84,
  nacionalidad: 'Estados Unidos', puntosPorPartido: 24.5, biografia: 'Tirador', fotoUrl: 'https://firebasestorage.googleapis.com/f.jpg',
};

test('alta: título, cuerpo con posición y dorsal, foto y datos', () => {
  const m = mensajeAlta('curry', curry);
  assert.equal(m.titulo, 'Nuevo jugador en EQUIPO BASKET');
  assert.equal(m.cuerpo, 'Stephen Curry (Base, dorsal 30) se ha unido a la plantilla.');
  assert.equal(m.imagen, curry.fotoUrl);
  assert.deepEqual(m.datos, { tipo: 'alta', playerId: 'curry' });
});

test('alta sin foto https no manda imagen', () => {
  assert.equal(mensajeAlta('x', { ...curry, fotoUrl: 'assets/x.jpg' }).imagen, undefined);
});

test('cambio: lista los campos modificados en el orden del formulario', () => {
  const m = mensajeCambio('curry', curry, { ...curry, puntosPorPartido: 30, edad: 38 });
  assert.equal(m.cuerpo, 'Stephen Curry: ha cambiado edad, puntos por partido.');
  assert.equal(m.datos.campos, 'edad,puntosPorPartido');
});

test('cambio: más de 4 campos se resume', () => {
  const m = mensajeCambio('curry', curry, { ...curry, edad: 1, altura: 1, peso: 1, dorsal: 1, nacionalidad: 'X' });
  assert.match(m.cuerpo, /y 1 más\.$/);
});

test('cambio sin diferencias devuelve null', () => {
  assert.equal(mensajeCambio('curry', curry, { ...curry }), null);
  assert.deepEqual(camposCambiados(curry, { ...curry }), []);
});

test('multicast: notificación común, Android prioridad alta y webpush', () => {
  const p = aMulticast(mensajeAlta('curry', curry), ['t1', 't2']);
  assert.deepEqual(p.tokens, ['t1', 't2']);
  assert.equal(p.notification.title, 'Nuevo jugador en EQUIPO BASKET');
  assert.equal(p.notification.imageUrl, curry.fotoUrl);
  assert.equal(p.android.priority, 'high');
  assert.equal(p.webpush.notification.tag, 'jugador-curry');
});

test('tokens caducados: solo los que fallan con error de registro', () => {
  const respuesta = {
    responses: [
      { success: true },
      { success: false, error: { code: 'messaging/registration-token-not-registered' } },
      { success: false, error: { code: 'messaging/internal-error' } },
    ],
  };
  assert.deepEqual(tokensCaducados(['a', 'b', 'c'], respuesta), ['b']);
});
