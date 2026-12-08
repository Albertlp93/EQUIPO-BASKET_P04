import { Component, computed, inject } from '@angular/core';
import { NotificationsService } from '../../services/notifications.service';

/**
 * Botón de la cabecera para activar las notificaciones push (Producto 4).
 * Los navegadores solo dejan pedir el permiso tras un gesto del usuario, por eso no se pide al cargar.
 */
@Component({
  selector: 'app-notifications-toggle',
  standalone: true,
  templateUrl: './notifications-toggle.html',
  styleUrl: './notifications-toggle.css',
})
export class NotificationsToggleComponent {
  readonly servicio = inject(NotificationsService);

  /** Primeros caracteres del token, para comprobarlo en Firestore y en las capturas. */
  readonly tokenCorto = computed(() => {
    const token = this.servicio.token();
    return token ? `${token.slice(0, 10)}…` : '';
  });

  activar(): void {
    void this.servicio.activar();
  }
}
