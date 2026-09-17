import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ApiResponse, Profile, Hero, About, ServiceItem,
  SkillCategory, Experience, Project, Testimonial, ContactInfo
} from '../../../core/models';

@Injectable({ providedIn: 'root' })
export class PortfolioService {
  private readonly API = `${environment.apiUrl}/public`;

  constructor(private http: HttpClient) {}

  getProfile(): Observable<Profile> {
    return this.http.get<ApiResponse<Profile>>(`${this.API}/profile`).pipe(map(r => r.data));
  }

  getHero(): Observable<Hero> {
    return this.http.get<ApiResponse<Hero>>(`${this.API}/hero`).pipe(map(r => r.data));
  }

  getAbout(): Observable<About> {
    return this.http.get<ApiResponse<About>>(`${this.API}/about`).pipe(map(r => r.data));
  }

  getServices(): Observable<ServiceItem[]> {
    return this.http.get<ApiResponse<ServiceItem[]>>(`${this.API}/services`).pipe(map(r => r.data));
  }

  getSkills(): Observable<SkillCategory[]> {
    return this.http.get<ApiResponse<SkillCategory[]>>(`${this.API}/skills`).pipe(map(r => r.data));
  }

  getExperience(): Observable<Experience[]> {
    return this.http.get<ApiResponse<Experience[]>>(`${this.API}/experience`).pipe(map(r => r.data));
  }

  getProjects(): Observable<Project[]> {
    return this.http.get<ApiResponse<Project[]>>(`${this.API}/projects`).pipe(map(r => r.data));
  }

  getProjectBySlug(slug: string): Observable<Project> {
    return this.http.get<ApiResponse<Project>>(`${this.API}/projects/${slug}`).pipe(map(r => r.data));
  }

  getTestimonials(): Observable<Testimonial[]> {
    return this.http.get<ApiResponse<Testimonial[]>>(`${this.API}/testimonials`).pipe(map(r => r.data));
  }

  getContactInfo(): Observable<ContactInfo> {
    return this.http.get<ApiResponse<ContactInfo>>(`${this.API}/contact-info`).pipe(map(r => r.data));
  }

  submitInquiry(data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.API}/contact`, data);
  }
}
