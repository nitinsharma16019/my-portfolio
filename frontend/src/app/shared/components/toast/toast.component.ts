import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      @for (toast of toasts$ | async; track toast.id) {
        <div class="toast-item" [ngClass]="toast.type">
          <span>{{ toast.message }}</span>
          <button class="toast-close" (click)="remove(toast.id)">&times;</button>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
  private toastService = inject(ToastService);
  toasts$ = this.toastService.toasts$;

  remove(id: number): void {
    this.toastService.remove(id);
  }
}
