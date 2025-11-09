import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SocketService, Usuario, Mensaje, Notificacion } from '../../services/socket';

@Component({
  selector: 'app-chat',
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
})
export class Chat implements OnInit, OnDestroy, AfterViewChecked {
  @Input() usuario!: Usuario;
  @ViewChild('mensajesContainer') private mensajesContainer!: ElementRef;

  mensajes: (Mensaje | Notificacion)[] = [];
  mensajeTexto: string = '';
  usuariosConectados: number = 0;
  listaUsuarios: Usuario[] = [];
  usuarioEscribiendo: string | null = null;
  private escribiendoTimeout: any;
  private shouldScroll: boolean = false;
  mostrarPanelUsuarios: boolean = false;

  constructor(private socketService: SocketService) {
    // Suscribirse a todos los eventos en el constructor
    // para que estén listos antes de que lleguen los datos
    
    // Escuchar historial
    this.socketService.onHistorial().subscribe((historial) => {
      console.log('Historial recibido:', historial.length, 'mensajes');
      this.mensajes = [...historial];
      this.shouldScroll = true;
    });

    // Escuchar mensajes nuevos
    this.socketService.onMensaje().subscribe((mensaje) => {
      this.mensajes.push(mensaje);
      this.shouldScroll = true;
    });

    // Escuchar notificaciones
    this.socketService.onNotificacion().subscribe((notificacion) => {
      this.mensajes.push(notificacion);
      this.shouldScroll = true;
    });

    // Escuchar usuarios conectados
    this.socketService.onUsuariosConectados().subscribe((count) => {
      this.usuariosConectados = count;
    });

    // Escuchar lista de usuarios
    this.socketService.onListaUsuarios().subscribe((usuarios) => {
      this.listaUsuarios = usuarios;
    });

    // Escuchar usuario escribiendo
    this.socketService.onUsuarioEscribiendo().subscribe((data) => {
      if (data.escribiendo) {
        this.usuarioEscribiendo = data.usuario;
      } else {
        this.usuarioEscribiendo = null;
      }
    });
  }

  ngOnInit(): void {
    // El componente está inicializado
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  ngOnDestroy(): void {
    this.socketService.disconnect();
  }

  enviarMensaje(): void {
    if (this.mensajeTexto.trim()) {
      this.socketService.enviarMensaje(this.mensajeTexto.trim());
      this.mensajeTexto = '';
      this.socketService.escribiendo(false);
    }
  }

  onInputChange(): void {
    // Notificar que está escribiendo
    if (this.mensajeTexto.trim()) {
      this.socketService.escribiendo(true);
      
      // Cancelar timeout previo
      if (this.escribiendoTimeout) {
        clearTimeout(this.escribiendoTimeout);
      }

      // Después de 2 segundos de inactividad, notificar que dejó de escribir
      this.escribiendoTimeout = setTimeout(() => {
        this.socketService.escribiendo(false);
      }, 2000);
    } else {
      this.socketService.escribiendo(false);
    }
  }

  isMensaje(item: any): item is Mensaje {
    return 'mensaje' in item;
  }

  isNotificacion(item: any): item is Notificacion {
    return 'tipo' in item;
  }

  formatearHora(timestamp: string): string {
    const fecha = new Date(timestamp);
    return fecha.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }

  private scrollToBottom(): void {
    try {
      this.mensajesContainer.nativeElement.scrollTop = 
        this.mensajesContainer.nativeElement.scrollHeight;
    } catch (err) {
      console.error('Error al hacer scroll:', err);
    }
  }

  salir(): void {
    if (confirm('¿Estás seguro de que quieres salir del chat?')) {
      this.socketService.disconnect();
      window.location.reload();
    }
  }

  togglePanelUsuarios(): void {
    this.mostrarPanelUsuarios = !this.mostrarPanelUsuarios;
  }
}
