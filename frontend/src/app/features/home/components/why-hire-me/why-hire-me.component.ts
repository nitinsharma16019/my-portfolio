import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';

@Component({
  selector: 'app-why-hire-me',
  standalone: true,
  imports: [CommonModule, ScrollAnimateDirective],
  templateUrl: './why-hire-me.component.html',
  styleUrl: './why-hire-me.component.scss',
})
export class WhyHireMeComponent {
  reasons = [
    { icon: 'bi bi-briefcase-fill', title: '4+ Years Professional Experience', description: 'Real industry experience building production applications used by actual businesses — not just hobby projects or demos.' },
    { icon: 'bi bi-layers-fill', title: 'Fullstack Expertise', description: 'I understand both frontend and backend, enabling me to deliver complete solutions from database design to pixel-perfect UI.' },
    { icon: 'bi bi-broadcast-pin', title: 'Real-Time Communication Specialist', description: 'Proven experience with WebRTC, SignalR, LiveKit, and Twilio for building live chat, video calling, and broadcasting features.' },
    { icon: 'bi bi-diagram-3-fill', title: 'Business Application Focus', description: "I don't just write code — I build CRMs, admin dashboards, and management systems that solve real business problems." },
    { icon: 'bi bi-code-slash', title: 'Clean & Scalable Architecture', description: 'I follow modular, component-based architecture principles that make applications easy to maintain, extend, and scale.' },
    { icon: 'bi bi-trophy-fill', title: 'Recognized Performance', description: 'Awarded Employee of the Month, consistently delivered complex projects across multiple companies and industries.' },
  ];
}
