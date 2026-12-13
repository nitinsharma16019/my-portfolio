import { Component, OnDestroy, OnInit } from '@angular/core';
import { forkJoin, of, catchError } from 'rxjs';
import { PortfolioService } from './services/portfolio.service';
import { NavbarComponent } from './components/navbar/navbar.component';
import { HeroComponent } from './components/hero/hero.component';
import { TrustStatsComponent } from './components/trust-stats/trust-stats.component';
import { ServicesSectionComponent } from './components/services-section/services-section.component';
import { FeaturedProjectsComponent } from './components/featured-projects/featured-projects.component';
import { SkillsSectionComponent } from './components/skills-section/skills-section.component';
import { ExperienceTimelineComponent } from './components/experience-timeline/experience-timeline.component';
import { WhyHireMeComponent } from './components/why-hire-me/why-hire-me.component';
import { AboutSectionComponent } from './components/about-section/about-section.component';
import { CredentialsSectionComponent } from './components/credentials-section/credentials-section.component';
import { TestimonialsSectionComponent } from './components/testimonials-section/testimonials-section.component';
import { CtaSectionComponent } from './components/cta-section/cta-section.component';
import { ContactSectionComponent } from './components/contact-section/contact-section.component';
import { FooterComponent } from './components/footer/footer.component';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    NavbarComponent, HeroComponent, TrustStatsComponent,
    ServicesSectionComponent, FeaturedProjectsComponent,
    SkillsSectionComponent, ExperienceTimelineComponent,
    WhyHireMeComponent, AboutSectionComponent, TestimonialsSectionComponent, CredentialsSectionComponent,
    CtaSectionComponent, ContactSectionComponent, FooterComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit, OnDestroy {
  constructor(private seo: SeoService, private portfolio: PortfolioService) {}

  ngOnInit(): void {
    this.seo.setHomePage();
    // Refine meta tags + structured data with live profile data (requests are shared/cached)
    forkJoin({
      profile: this.portfolio.getProfile().pipe(catchError(() => of(null))),
      skills: this.portfolio.getSkills().pipe(catchError(() => of([]))),
      experience: this.portfolio.getExperience().pipe(catchError(() => of([]))),
    }).subscribe(({ profile, skills, experience }) => this.seo.setProfileData(profile, skills, experience));
  }

  ngOnDestroy(): void {
    this.seo.clearJsonLd('person');
  }
}
