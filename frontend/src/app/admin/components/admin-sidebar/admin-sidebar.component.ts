import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-sidebar.component.html',
  styleUrl: './admin-sidebar.component.scss',
})
export class AdminSidebarComponent {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();

  menuItems: Array<{icon: string; label: string; route: string; exact?: boolean; badge?: string}> = [
    { icon: 'bi bi-speedometer2', label: 'Dashboard', route: '/admin/dashboard', exact: true },
    { icon: 'bi bi-person-fill', label: 'Profile', route: '/admin/profile' },
    { icon: 'bi bi-stars', label: 'Hero Section', route: '/admin/hero' },
    { icon: 'bi bi-info-circle-fill', label: 'About', route: '/admin/about' },
    { icon: 'bi bi-gear-fill', label: 'Services', route: '/admin/services' },
    { icon: 'bi bi-cpu-fill', label: 'Skills', route: '/admin/skills' },
    { icon: 'bi bi-briefcase-fill', label: 'Experience', route: '/admin/experience' },
    { icon: 'bi bi-folder-fill', label: 'Projects', route: '/admin/projects' },
    { icon: 'bi bi-chat-quote-fill', label: 'Testimonials', route: '/admin/testimonials' },
    { icon: 'bi bi-telephone-fill', label: 'Contact Info', route: '/admin/contact' },
    { icon: 'bi bi-inbox-fill', label: 'Inquiries', route: '/admin/inquiries' },
  ];

  constructor(private authService: AuthService) {}

  logout(): void {
    this.authService.logout();
  }
}
