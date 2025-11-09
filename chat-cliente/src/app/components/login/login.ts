import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  @Output() onLogin = new EventEmitter<string>();
  
  nombreUsuario: string = '';

  ingresar(): void {
    if (this.nombreUsuario.trim()) {
      this.onLogin.emit(this.nombreUsuario.trim());
    }
  }
}
