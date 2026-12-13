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
  // Copy is limited to experience and skills stated in the portfolio content.
  reasons = [
    { icon: 'bi bi-people-fill', title: 'Team Lead & Production Delivery', description: '4+ years shipping production applications for real businesses, including leading development and guiding the team from requirements to release.' },
    { icon: 'bi bi-layers-fill', title: 'True Full-Stack Range', description: 'Angular and React on the frontend; Node.js/Express and C# .NET Core Web API (ADO.NET) on the backend; MongoDB and SQL for data.' },
    { icon: 'bi bi-broadcast-pin', title: 'Real-Time Communication', description: 'Hands-on with WebRTC, SignalR, LiveKit and Twilio — live chat, audio/video calling and broadcasting in production.' },
    { icon: 'bi bi-phone-fill', title: 'Web to Mobile', description: 'Cross-platform apps with React Native, Ionic and Capacitor, sharing logic with the web codebase.' },
    { icon: 'bi bi-cloud-check-fill', title: 'Cloud & AI Integrations', description: 'Firebase, AWS and Azure services, plus Claude AI and OpenAI API integrations for intelligent product features.' },
    { icon: 'bi bi-trophy-fill', title: 'Recognized Performance', description: 'Awarded Employee of the Month, with consistent delivery of complex business applications across multiple companies.' },
  ];
}
