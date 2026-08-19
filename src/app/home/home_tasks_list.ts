import { Component, signal } from '@angular/core';
import { MatCard, MatCardActions, MatCardHeader, MatCardContent, MatCardSubtitle, MatCardTitle } from '@angular/material/card';
import {MatButtonToggleModule} from '@angular/material/button-toggle';
import { MatExpansionModule } from '@angular/material/expansion';

@Component({
  selector: 'home-tasks-list',
  imports: [MatCard, MatExpansionModule, MatCardHeader, MatCardTitle, MatCardSubtitle, MatCardActions, MatButtonToggleModule, MatCardContent],
  template: `
    <mat-card class="example-card mx-auto w-[72vw] max-w-[72vw]" appearance="outlined">
        <mat-card-header>
            <div mat-card-avatar class="example-header-image"></div>
            <mat-card-title>📋 Tareas</mat-card-title>
            <mat-card-subtitle>Tareas para el día seleccionado en el calendario</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content class="mt-4">
            <!-- Panel colapsable de filtros -->
            <mat-accordion>
            <mat-expansion-panel class="!shadow-none !border border-slate-200 dark:border-slate-700 w-fit">
                <mat-expansion-panel-header>
                <mat-panel-title class="flex items-center gap-2 font-medium">
                    🔍 Filtros
                </mat-panel-title>
                </mat-expansion-panel-header>

                <section class="py-2 flex flex-col gap-2">
                <h4 class="text-sm font-semibold">Estado</h4>
                
                <mat-button-toggle-group
                    name="taskStatus"
                    aria-label="Filtro por estado de tareas"
                    [hideMultipleSelectionIndicator]="hideMultipleSelectionIndicator()"
                    multiple
                    class="flex-wrap"
                >
                    <mat-button-toggle value="pending">☑️ Pendiente</mat-button-toggle>
                    <mat-button-toggle value="completed">✅ Completado</mat-button-toggle>
                    <mat-button-toggle value="canceled">❌ Cancelado</mat-button-toggle>
                </mat-button-toggle-group>
                </section>
            </mat-expansion-panel>
            </mat-accordion>

            <!-- Lista de tareas -->
            <div class="mt-4">
            <ul class="list-disc pl-5 space-y-1">
                <li>- ad</li>
            </ul>
            </div>
        </mat-card-content>

        <mat-card-actions align="end">
            <!-- Acciones si son necesarias -->
        </mat-card-actions>
    </mat-card>
  `,
  styleUrl: 'home_tasks_list.css',
})
export class HomeTasks {
  hideSingleSelectionIndicator = signal(false);
  hideMultipleSelectionIndicator = signal(false);

  toggleSingleSelectionIndicator() {
    this.hideSingleSelectionIndicator.update(value => !value);
  }

  toggleMultipleSelectionIndicator() {
    this.hideMultipleSelectionIndicator.update(value => !value);
  }
}
