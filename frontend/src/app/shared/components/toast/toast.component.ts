import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss',
})
export class ToastComponent {
  private toastService = inject(ToastService);
  toasts$ = this.toastService.toasts$;

  readonly icons: Record<Toast['type'], string> = {
    success: 'bi-check-lg',
    error: 'bi-x-lg',
    info: 'bi-info-lg',
    warning: 'bi-exclamation-lg',
  };

  remove(id: number): void {
    this.toastService.remove(id);
  }
}
