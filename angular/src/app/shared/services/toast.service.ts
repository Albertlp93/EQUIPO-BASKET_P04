import { Injectable, signal } from '@angular/core';

export type TipoToast = 'exito' | 'error' | 'info' | 'notificacion';

/** Botón opcional dentro del aviso (por ejemplo, «Ver ficha» en una notificación push). */
export interface AccionToast {
  texto: string;
  ejecutar: () => void;
}

export interface Toast {
  id: number;
  tipo: TipoToast;
  texto: string;
  accion?: AccionToast;
}

/** Mensajes emergentes (guardado correcto, errores...). Desaparecen solos. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private siguienteId = 1;
  readonly toasts = signal<Toast[]>([]);

  exito(texto: string): void {
    // Un éxito deja obsoletos los errores anteriores.
    this.toasts.update((lista) => lista.filter((t) => t.tipo !== 'error'));
    this.mostrar('exito', texto);
  }

  error(texto: string): void {
    this.mostrar('error', texto, 6000);
  }

  info(texto: string): void {
    this.mostrar('info', texto);
  }

  /** Notificación push recibida con la app abierta (Producto 4). Dura más para dar tiempo a leerla. */
  mostrarNotificacion(texto: string, accion?: AccionToast): void {
    this.mostrar('notificacion', texto, 8000, accion);
  }

  cerrar(id: number): void {
    this.toasts.update((lista) => lista.filter((t) => t.id !== id));
  }

  private mostrar(tipo: TipoToast, texto: string, duracionMs = 4000, accion?: AccionToast): void {
    const id = this.siguienteId++;
    this.toasts.update((lista) => [...lista, { id, tipo, texto, accion }]);
    setTimeout(() => this.cerrar(id), duracionMs);
  }
}
