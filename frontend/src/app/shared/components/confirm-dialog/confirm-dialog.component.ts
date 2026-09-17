import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (show) {
      <div class="confirm-overlay" (click)="onCancel()">
        <div class="confirm-dialog" (click)="$event.stopPropagation()">
          <h5>{{ title }}</h5>
          <p>{{ message }}</p>
          <div class="confirm-actions">
            <button class="btn btn-sm btn-outline-secondary" (click)="onCancel()">Cancel</button>
            <button class="btn btn-sm btn-danger" (click)="onConfirm()" [disabled]="loading">
              {{ loading ? 'Processing...' : confirmText }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .confirm-overlay {
      position: fixed; inset: 0; background: var(--modal-overlay);
      display: flex; align-items: center; justify-content: center; z-index: 1050;
    }
    .confirm-dialog {
      background: var(--card-bg); border: 1px solid var(--border-color);
      border-radius: 12px; padding: 2rem; max-width: 420px; width: 90%;
      h5 { margin-bottom: 0.5rem; color: var(--text-primary); }
      p { color: var(--text-secondary); margin-bottom: 1.5rem; font-size: 0.95rem; }
    }
    .confirm-actions { display: flex; gap: 0.75rem; justify-content: flex-end; }
  `],
})
export class ConfirmDialogComponent {
  @Input() show = false;
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to proceed?';
  @Input() confirmText = 'Delete';
  @Input() loading = false;
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm(): void { this.confirmed.emit(); }
  onCancel(): void { this.cancelled.emit(); }
}
