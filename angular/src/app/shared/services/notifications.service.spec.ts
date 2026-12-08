import { TestBed } from '@angular/core/testing';
import { FirebaseApp } from '@angular/fire/app';
import { Firestore } from '@angular/fire/firestore';
import { NotificationsService } from './notifications.service';

describe('NotificationsService', () => {
  it('en un navegador sin service worker (jsdom) queda como no soportado sin tocar Firebase', async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: FirebaseApp, useValue: {} },
        { provide: Firestore, useValue: {} },
      ],
    });
    const servicio = TestBed.inject(NotificationsService);
    await servicio.iniciar();
    expect(servicio.estado()).toBe('no-soportado');
    await servicio.activar();
    expect(servicio.estado()).toBe('no-soportado');
  });
});
