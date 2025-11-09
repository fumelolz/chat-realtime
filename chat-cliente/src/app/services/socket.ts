import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';

export interface Usuario {
  id: string;
  nombre: string;
  color: string;
  conectadoEn: string;
}

export interface Mensaje {
  id: number;
  usuario: string;
  color: string;
  mensaje: string;
  timestamp: string;
}

export interface Notificacion {
  tipo: 'conexion' | 'desconexion';
  mensaje: string;
  timestamp: string;
  color: string;
}

@Injectable({
  providedIn: 'root',
})
export class SocketService {
  private socket: Socket;
  private readonly SERVER_URL = 'http://localhost:3000';
  private historialCache: Mensaje[] = [];

  constructor() {
    this.socket = io(this.SERVER_URL, {
      autoConnect: false,
    });

    // Cachear el historial cuando llegue, ANTES de que el componente se suscriba
    this.socket.on('historial', (historial: Mensaje[]) => {
      console.log('Historial recibido en servicio:', historial.length, 'mensajes');
      this.historialCache = historial;
    });
  }

  // Conectar al servidor
  connect(): void {
    if (!this.socket.connected) {
      this.socket.connect();
    }
  }

  // Desconectar
  disconnect(): void {
    if (this.socket.connected) {
      this.socket.disconnect();
    }
  }

  // Registrar usuario
  registrarUsuario(nombre: string): void {
    this.socket.emit('registrar-usuario', nombre);
  }

  // Enviar mensaje
  enviarMensaje(mensaje: string): void {
    this.socket.emit('chat', mensaje);
  }

  // Notificar que está escribiendo
  escribiendo(estado: boolean): void {
    this.socket.emit('escribiendo', estado);
  }

  // Escuchar cuando el usuario es registrado
  onUsuarioRegistrado(): Observable<Usuario> {
    return new Observable((observer) => {
      this.socket.on('usuario-registrado', (usuario: Usuario) => {
        observer.next(usuario);
      });
    });
  }

  // Escuchar historial de mensajes
  onHistorial(): Observable<Mensaje[]> {
    return new Observable((observer) => {
      // Si ya hay historial cacheado, enviarlo inmediatamente
      if (this.historialCache.length > 0) {
        console.log('📤 Enviando historial desde cache:', this.historialCache.length, 'mensajes');
        observer.next(this.historialCache);
      }

      // También escuchar nuevos historiales (por si se reconecta)
      this.socket.on('historial', (historial: Mensaje[]) => {
        console.log('📚 Historial recibido en observable:', historial.length, 'mensajes');
        observer.next(historial);
      });
    });
  }

  // Escuchar mensajes nuevos
  onMensaje(): Observable<Mensaje> {
    return new Observable((observer) => {
      this.socket.on('chat', (mensaje: Mensaje) => {
        observer.next(mensaje);
      });
    });
  }

  // Escuchar notificaciones
  onNotificacion(): Observable<Notificacion> {
    return new Observable((observer) => {
      this.socket.on('notificacion', (notificacion: Notificacion) => {
        observer.next(notificacion);
      });
    });
  }

  // Escuchar usuarios conectados
  onUsuariosConectados(): Observable<number> {
    return new Observable((observer) => {
      this.socket.on('usuarios-conectados', (count: number) => {
        observer.next(count);
      });
    });
  }

  // Escuchar lista de usuarios
  onListaUsuarios(): Observable<Usuario[]> {
    return new Observable((observer) => {
      this.socket.on('lista-usuarios', (usuarios: Usuario[]) => {
        observer.next(usuarios);
      });
    });
  }

  // Escuchar usuario escribiendo
  onUsuarioEscribiendo(): Observable<{ usuario: string; escribiendo: boolean }> {
    return new Observable((observer) => {
      this.socket.on('usuario-escribiendo', (data) => {
        observer.next(data);
      });
    });
  }

  // Verificar conexión
  isConnected(): boolean {
    return this.socket.connected;
  }
}
