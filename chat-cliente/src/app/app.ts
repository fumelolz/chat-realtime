import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Login } from './components/login/login';
import { Chat } from './components/chat/chat';
import { SocketService, Usuario } from './services/socket';

@Component({
  selector: 'app-root',
  imports: [CommonModule, Login, Chat],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  usuario: Usuario | null = null;
  conectado: boolean = false;

  constructor(private socketService: SocketService) {}

  onLogin(nombre: string): void {
    // Escuchar confirmación de registro ANTES de conectar
    this.socketService.onUsuarioRegistrado().subscribe((usuario) => {
      this.usuario = usuario;
      this.conectado = true;
      console.log('✅ Usuario registrado:', usuario);
    });

    // Conectar al servidor
    this.socketService.connect();

    // Registrar usuario
    this.socketService.registrarUsuario(nombre);
  }
}
