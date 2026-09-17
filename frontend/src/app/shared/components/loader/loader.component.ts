import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loader',
  standalone: true,
  template: `
    <div class="loader-wrapper" [class.fullscreen]="fullscreen">
      <div class="spinner"></div>
      @if (message) { <p class="loader-message">{{ message }}</p> }
    </div>
  `,
  styles: [`
    .loader-wrapper {
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; padding: 3rem; gap: 1rem;
      &.fullscreen { min-height: 60vh; }
    }
    .spinner {
      width: 40px; height: 40px;
      border: 3px solid var(--border-color);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .loader-message { color: var(--text-secondary); font-size: 0.9rem; }
  `],
})
export class LoaderComponent {
  @Input() fullscreen = false;
  @Input() message = '';
}
