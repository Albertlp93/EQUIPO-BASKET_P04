import { EnvironmentInjector, Injectable, inject, runInInjectionContext, signal } from '@angular/core';
import { FirebaseApp } from '@angular/fire/app';
import { Firestore, doc, serverTimestamp, setDoc } from '@angular/fire/firestore';
import { Messaging, getMessaging, getToken, isSupported, onMessage } from '@angular/fire/messaging';
import { environment } from '../../../environments/environment';
import { ToastService } from './toast.service';

/** Colección de Firestore donde se guardan los tokens; la Cloud Function envía a todos ellos. */
export const DISPOSITIVOS_COLLECTION = 'dispositivos';

/** Ruta del service worker (está en `public/`, Angular lo sirve en la raíz). */
export const SW_URL = '/firebase-messaging-sw.js';

/**
 * - `comprobando`: aún no se sabe si el navegador las admite.
 * - `no-soportado`: navegador sin Push API/Service Worker (o la app está dentro de un iframe).
 * - `pendiente`: el usuario todavía no ha dado permiso.
 * - `activando`: se ha pulsado el botón y se está obteniendo el token.
 * - `activas`: permiso concedido y token registrado en Firestore.
 * - `bloqueadas`: el usuario ha denegado el permiso en el navegador.
 * - `error`: ha fallado el registro (por ejemplo, falta la clave VAPID).
 */
export type EstadoNotificaciones = 'comprobando' | 'no-soportado' | 'pendiente' | 'activando' | 'activas' | 'bloqueadas' | 'error';

/**
 * Notificaciones push web con Firebase Cloud Messaging.
 *
 * 1. Pide permiso al navegador (`Notification.requestPermission`), siempre tras un clic del usuario.
 * 2. Registra el service worker `firebase-messaging-sw.js` (notificaciones en segundo plano).
 * 3. Obtiene el token FCM con la clave VAPID y lo guarda en `dispositivos/{token}`.
 * 4. Con la pestaña visible, `onMessage` recibe el mensaje y se muestra como aviso con botón «Ver ficha».
 */
@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly app = inject(FirebaseApp);
  private readonly firestore = inject(Firestore);
  private readonly toast = inject(ToastService);
  private readonly injector = inject(EnvironmentInjector);

  readonly estado = signal<EstadoNotificaciones>('comprobando');
  /** Último token obtenido (se muestra recortado en la interfaz para las capturas del documento). */
  readonly token = signal<string | null>(null);
  /** Jugador que hay que abrir porque se ha pulsado una notificación. */
  readonly jugadorSolicitado = signal<string | null>(null);

  private messaging?: Messaging;
  private escuchando = false;

  private enContexto<T>(fn: () => T): T {
    return runInInjectionContext(this.injector, fn);
  }

  /**
   * Se llama al arrancar la app. Comprueba si el navegador admite push y, si el permiso
   * ya estaba concedido de una visita anterior, vuelve a registrar el token sin preguntar.
   */
  async iniciar(): Promise<void> {
    this.escucharServiceWorker();
    if (!(await this.soportado())) {
      this.estado.set('no-soportado');
      return;
    }
    switch (Notification.permission) {
      case 'granted':
        await this.registrar();
        break;
      case 'denied':
        this.estado.set('bloqueadas');
        break;
      default:
        this.estado.set('pendiente');
    }
  }

  /** Botón «Activar notificaciones»: pide el permiso del navegador y registra el dispositivo. */
  async activar(): Promise<void> {
    if (!(await this.soportado())) {
      this.estado.set('no-soportado');
      return;
    }
    this.estado.set('activando');
    const permiso = await Notification.requestPermission();
    if (permiso !== 'granted') {
      this.estado.set(permiso === 'denied' ? 'bloqueadas' : 'pendiente');
      this.toast.error('Sin permiso no se pueden mostrar notificaciones. Puedes activarlo desde el candado de la barra de direcciones.');
      return;
    }
    if (await this.registrar()) {
      this.toast.exito('Notificaciones activadas: te avisaremos cuando se cree o se modifique un jugador.');
    }
  }

  private async soportado(): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) {
      return false;
    }
    try {
      return await this.enContexto(() => isSupported());
    } catch {
      return false;
    }
  }

  /** Registra el service worker, obtiene el token y lo guarda en Firestore. */
  private async registrar(): Promise<boolean> {
    if (!environment.vapidKey || environment.vapidKey.startsWith('PEGAR_')) {
      this.estado.set('error');
      this.toast.error('Falta la clave VAPID en src/environments/environment.ts.');
      return false;
    }
    try {
      const registro = await navigator.serviceWorker.register(SW_URL);
      this.messaging ??= this.enContexto(() => getMessaging(this.app));
      const messaging = this.messaging;
      const token = await this.enContexto(() =>
        getToken(messaging, { vapidKey: environment.vapidKey, serviceWorkerRegistration: registro }),
      );
      await this.enContexto(() =>
        setDoc(doc(this.firestore, DISPOSITIVOS_COLLECTION, token), {
          token,
          plataforma: 'web',
          actualizado: serverTimestamp(),
        }),
      );
      this.token.set(token);
      this.escucharPrimerPlano(messaging);
      this.estado.set('activas');
      return true;
    } catch (error) {
      console.error('[notificaciones] No se ha podido registrar el dispositivo', error);
      this.estado.set('error');
      this.toast.error('No se han podido activar las notificaciones.');
      return false;
    }
  }

  /** Mensajes que llegan con la pestaña visible: el navegador no los muestra, se pintan como aviso. */
  private escucharPrimerPlano(messaging: Messaging): void {
    if (this.escuchando) {
      return;
    }
    this.escuchando = true;
    this.enContexto(() =>
      onMessage(messaging, (payload) => {
        const titulo = payload.notification?.title ?? 'EQUIPO BASKET';
        const cuerpo = payload.notification?.body ?? '';
        const playerId = payload.data?.['playerId'];
        this.toast.mostrarNotificacion(
          `${titulo}. ${cuerpo}`,
          playerId ? { texto: 'Ver ficha', ejecutar: () => this.jugadorSolicitado.set(playerId) } : undefined,
        );
      }),
    );
  }

  /** Clic en una notificación con la app ya abierta: el service worker avisa por postMessage. */
  private escucharServiceWorker(): void {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }
    navigator.serviceWorker.addEventListener('message', (evento: MessageEvent) => {
      if (evento.data?.tipo === 'abrir-jugador' && evento.data.playerId) {
        this.jugadorSolicitado.set(evento.data.playerId);
      }
    });
  }
}
