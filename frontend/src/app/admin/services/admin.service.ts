import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, DashboardStats, ServiceItem, SkillCategory, Experience, Project, ProjectCategory, Testimonial, ContactInfo, Profile, Hero, About, InquiryListResponse, Inquiry, Media, Credential } from '../../core/models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly API = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  // Dashboard
  getStats(): Observable<DashboardStats> {
    return this.http.get<ApiResponse<DashboardStats>>(`${this.API}/dashboard/stats`).pipe(map(r => r.data));
  }

  // Profile
  getProfile(): Observable<Profile> {
    return this.http.get<ApiResponse<Profile>>(`${this.API}/profile`).pipe(map(r => r.data));
  }
  updateProfile(data: Partial<Profile>): Observable<ApiResponse<Profile>> {
    return this.http.put<ApiResponse<Profile>>(`${this.API}/profile`, data);
  }

  // Hero
  getHero(): Observable<Hero> {
    return this.http.get<ApiResponse<Hero>>(`${this.API}/hero`).pipe(map(r => r.data));
  }
  updateHero(data: Partial<Hero>): Observable<ApiResponse<Hero>> {
    return this.http.put<ApiResponse<Hero>>(`${this.API}/hero`, data);
  }

  // About
  getAbout(): Observable<About> {
    return this.http.get<ApiResponse<About>>(`${this.API}/about`).pipe(map(r => r.data));
  }
  updateAbout(data: Partial<About>): Observable<ApiResponse<About>> {
    return this.http.put<ApiResponse<About>>(`${this.API}/about`, data);
  }

  // Services
  getServices(): Observable<ServiceItem[]> {
    return this.http.get<ApiResponse<ServiceItem[]>>(`${this.API}/services`).pipe(map(r => r.data));
  }
  createService(data: Partial<ServiceItem>): Observable<ApiResponse<ServiceItem>> {
    return this.http.post<ApiResponse<ServiceItem>>(`${this.API}/services`, data);
  }
  updateService(id: string, data: Partial<ServiceItem>): Observable<ApiResponse<ServiceItem>> {
    return this.http.put<ApiResponse<ServiceItem>>(`${this.API}/services/${id}`, data);
  }
  deleteService(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.API}/services/${id}`);
  }
  toggleService(id: string): Observable<ApiResponse<ServiceItem>> {
    return this.http.patch<ApiResponse<ServiceItem>>(`${this.API}/services/${id}/toggle`, {});
  }

  // Skills
  getSkills(): Observable<SkillCategory[]> {
    return this.http.get<ApiResponse<SkillCategory[]>>(`${this.API}/skills`).pipe(map(r => r.data));
  }
  createSkill(data: Partial<SkillCategory>): Observable<ApiResponse<SkillCategory>> {
    return this.http.post<ApiResponse<SkillCategory>>(`${this.API}/skills`, data);
  }
  updateSkill(id: string, data: Partial<SkillCategory>): Observable<ApiResponse<SkillCategory>> {
    return this.http.put<ApiResponse<SkillCategory>>(`${this.API}/skills/${id}`, data);
  }
  deleteSkill(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.API}/skills/${id}`);
  }

  // Experience
  getExperience(): Observable<Experience[]> {
    return this.http.get<ApiResponse<Experience[]>>(`${this.API}/experience`).pipe(map(r => r.data));
  }
  createExperience(data: Partial<Experience>): Observable<ApiResponse<Experience>> {
    return this.http.post<ApiResponse<Experience>>(`${this.API}/experience`, data);
  }
  updateExperience(id: string, data: Partial<Experience>): Observable<ApiResponse<Experience>> {
    return this.http.put<ApiResponse<Experience>>(`${this.API}/experience/${id}`, data);
  }
  deleteExperience(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.API}/experience/${id}`);
  }

  // Projects
  getProjects(): Observable<Project[]> {
    return this.http.get<ApiResponse<Project[]>>(`${this.API}/projects`).pipe(map(r => r.data));
  }
  createProject(data: Partial<Project>): Observable<ApiResponse<Project>> {
    return this.http.post<ApiResponse<Project>>(`${this.API}/projects`, data);
  }
  updateProject(id: string, data: Partial<Project>): Observable<ApiResponse<Project>> {
    return this.http.put<ApiResponse<Project>>(`${this.API}/projects/${id}`, data);
  }
  deleteProject(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.API}/projects/${id}`);
  }
  toggleProject(id: string): Observable<ApiResponse<Project>> {
    return this.http.patch<ApiResponse<Project>>(`${this.API}/projects/${id}/toggle`, {});
  }
  getProjectCategories(): Observable<ProjectCategory[]> {
    return this.http.get<ApiResponse<ProjectCategory[]>>(`${this.API}/project-categories`).pipe(map(r => r.data));
  }

  // Testimonials
  getTestimonials(): Observable<Testimonial[]> {
    return this.http.get<ApiResponse<Testimonial[]>>(`${this.API}/testimonials`).pipe(map(r => r.data));
  }
  createTestimonial(data: Partial<Testimonial>): Observable<ApiResponse<Testimonial>> {
    return this.http.post<ApiResponse<Testimonial>>(`${this.API}/testimonials`, data);
  }
  updateTestimonial(id: string, data: Partial<Testimonial>): Observable<ApiResponse<Testimonial>> {
    return this.http.put<ApiResponse<Testimonial>>(`${this.API}/testimonials/${id}`, data);
  }
  deleteTestimonial(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.API}/testimonials/${id}`);
  }

  // Education & achievements
  getCredentials(): Observable<Credential[]> {
    return this.http.get<ApiResponse<Credential[]>>(`${this.API}/credentials`).pipe(map(r => r.data));
  }
  createCredential(data: Partial<Credential>): Observable<ApiResponse<Credential>> {
    return this.http.post<ApiResponse<Credential>>(`${this.API}/credentials`, data);
  }
  updateCredential(id: string, data: Partial<Credential>): Observable<ApiResponse<Credential>> {
    return this.http.put<ApiResponse<Credential>>(`${this.API}/credentials/${id}`, data);
  }
  toggleCredential(id: string): Observable<ApiResponse<Credential>> {
    return this.http.patch<ApiResponse<Credential>>(`${this.API}/credentials/${id}/toggle`, {});
  }
  deleteCredential(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.API}/credentials/${id}`);
  }

  // Contact Info
  getContactInfo(): Observable<ContactInfo> {
    return this.http.get<ApiResponse<ContactInfo>>(`${this.API}/contact-info`).pipe(map(r => r.data));
  }
  updateContactInfo(data: Partial<ContactInfo>): Observable<ApiResponse<ContactInfo>> {
    return this.http.put<ApiResponse<ContactInfo>>(`${this.API}/contact-info`, data);
  }

  // Inquiries
  getInquiries(params?: any): Observable<InquiryListResponse> {
    return this.http.get<ApiResponse<InquiryListResponse>>(`${this.API}/inquiries`, { params }).pipe(map(r => r.data));
  }
  getInquiry(id: string): Observable<Inquiry> {
    return this.http.get<ApiResponse<Inquiry>>(`${this.API}/inquiries/${id}`).pipe(map(r => r.data));
  }
  updateInquiry(id: string, data: any): Observable<ApiResponse<Inquiry>> {
    return this.http.patch<ApiResponse<Inquiry>>(`${this.API}/inquiries/${id}`, data);
  }
  deleteInquiry(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.API}/inquiries/${id}`);
  }

  // Media
  uploadMedia(file: File, folder: string = 'portfolio/general'): Observable<ApiResponse<Media>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    return this.http.post<ApiResponse<Media>>(`${this.API}/media/upload`, formData);
  }
}
