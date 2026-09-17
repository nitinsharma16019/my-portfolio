import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AdminSidebarComponent } from './components/admin-sidebar/admin-sidebar.component';
import { AdminTopbarComponent } from './components/admin-topbar/admin-topbar.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, AdminSidebarComponent, AdminTopbarComponent],
  template: `
    <div class="admin-layout">
      <app-admin-sidebar [isOpen]="sidebarOpen" (close)="sidebarOpen = false" />
      <app-admin-topbar (toggleSidebar)="sidebarOpen = !sidebarOpen" />
      <main class="admin-content" (click)="sidebarOpen = false">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`.admin-content { padding-top: 80px; }`],
})
export class AdminLayoutComponent {
  sidebarOpen = false;
}
