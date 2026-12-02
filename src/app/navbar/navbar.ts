import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarItemComponent } from './navbar-item';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, NavbarItemComponent],
  template: `
    <nav class="navbar justify-between items-center my-2 mx-[2vw] rounded-2xl border-gray-200 border-2">
      <ul class="flex gap-4">
        <navbar-item href="/" text="Inicio" />
        <navbar-item href="/meetings" text="Reuniones" />
        <navbar-item href="/contacts" text="Contactos" />
      </ul>
      <ul class="flex items-center gap-3">
        @if (authService.isAuthenticated()) {
          <li class="text-sm font-medium text-gray-700">
            Hola, {{ authService.currentUser()?.firstName }}
          </li>
          <li>
            <button
              (click)="authService.logout()"
              class="rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Cerrar sesión
            </button>
          </li>
        } @else {
          <navbar-item class="login-button justify-end text-white" href="/login" text="Ingresar" />
        }
      </ul>
    </nav>
  `,
  styleUrl: './navbar.css',
})
export class Navbar {
  readonly authService = inject(AuthService);
}

