import { Component, ViewEncapsulation } from '@angular/core';
import { MatCalendarCellClassFunction, MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'home-calendar',
  standalone: true,
  imports: [MatDatepickerModule, MatNativeDateModule, MatCardModule],
  template: `
    <mat-card class="max-w-[300px]">
      <mat-calendar 
        [(selected)]="selectedDate" 
        [dateClass]="dateClassFn">
      </mat-calendar>
    </mat-card>
  `,
  styleUrls: ['home_calendar.css'],
  encapsulation: ViewEncapsulation.None, // Obligatorio para aplicar estilos globales a celdas
})
export class HomeCalendar {
  selectedDate: Date | null = null;

  // Tu base de datos de eventos simples
  eventos: { [key: string]: 'azul' | 'amarillo' | 'rojo' } = {
    '2026-08-05': 'azul',     // Recordatorio médico
    '2026-08-12': 'rojo',     // Entrega urgente
    '2026-08-20': 'amarillo', // Cumpleaños
    '2026-08-25': 'azul'
  };

  // Función que asigna la clase CSS según el color del evento
  dateClassFn: MatCalendarCellClassFunction<Date> = (cellDate, view) => {
    if (view === 'month') {
      const fechaString = this.formatearFecha(cellDate);
      const color = this.eventos[fechaString];
      return color ? `evento-${color}` : '';
    }
    return '';
  };

  // Convierte la fecha del calendario a formato YYYY-MM-DD
  private formatearFecha(date: Date): string {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
}
