import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { ApiResponse, LoginRequest, LoginResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API_URL = `${environment.apiUrl}/admin/auth`;
  private loggedIn = new BehaviorSubject<boolean>(this.hasToken());

  isLoggedIn$ = this.loggedIn.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  private hasToken(): boolean {
    return !!localStorage.getItem('portfolio_token');
  }

  getToken(): string | null {
    return localStorage.getItem('portfolio_token');
  }

  login(credentials: LoginRequest): Observable<ApiResponse<LoginResponse>> {
    return this.http.post<ApiResponse<LoginResponse>>(`${this.API_URL}/login`, credentials).pipe(
      tap((res) => {
        if (res.data?.token) {
          localStorage.setItem('portfolio_token', res.data.token);
          localStorage.setItem('portfolio_admin', JSON.stringify(res.data.admin));
          this.loggedIn.next(true);
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem('portfolio_token');
    localStorage.removeItem('portfolio_admin');
    this.loggedIn.next(false);
    this.router.navigate(['/admin/login']);
  }

  getAdmin(): any {
    const admin = localStorage.getItem('portfolio_admin');
    return admin ? JSON.parse(admin) : null;
  }

  isAuthenticated(): boolean {
    return this.hasToken();
  }

  changePassword(currentPassword: string, newPassword: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.API_URL}/change-password`, { currentPassword, newPassword });
  }
}
