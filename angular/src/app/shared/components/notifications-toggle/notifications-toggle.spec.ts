import { TestBed } from '@angular/core/testing';
import { NotificationsToggleComponent } from './notifications-toggle';
import { NotificationsService } from '../../services/notifications.service';
import { crearNotificationsServiceMock } from '../../../testing/firebase.mocks';

describe('NotificationsToggleComponent', () => {
  let servicio: ReturnType<typeof crearNotificationsServiceMock>;

  beforeEach(async () => {
    servicio = crearNotificationsServiceMock();
    await TestBed.configureTestingModule({
      imports: [NotificationsToggleComponent],
      providers: [{ provide: NotificationsService, useValue: servicio }],
    }).compileComponents();
  });

  it('sin permiso muestra el botón y al pulsarlo pide activarlas', async () => {
    const fixture = TestBed.createComponent(NotificationsToggleComponent);
    await fixture.whenStable();
    const boton = (fixture.nativeElement as HTMLElement).querySelector('button');
    expect(boton?.textContent).toContain('Activar notificaciones');
    boton?.click();
    expect(servicio.activar).toHaveBeenCalled();
  });

  it('con el token registrado indica que están activas', async () => {
    servicio.estado.set('activas');
    servicio.token.set('abcdefghijklmnopqrstuvwxyz');
    const fixture = TestBed.createComponent(NotificationsToggleComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('button')).toBeNull();
    expect(el.textContent).toContain('Notificaciones activas');
    expect(el.querySelector('[title]')?.getAttribute('title')).toContain('abcdefghij');
  });

  it('si el usuario las bloquea lo indica', async () => {
    servicio.estado.set('bloqueadas');
    const fixture = TestBed.createComponent(NotificationsToggleComponent);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('bloqueadas');
  });
});
