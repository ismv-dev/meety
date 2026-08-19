import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarItemComponent } from './navbar-item';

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
      <ul class="flex">
        <navbar-item class="login-button justify-end" href="/login" text="Ingresar" />
      </ul>
    </nav>
  `,
  styleUrl: './navbar.css',
})
export class Navbar {}
