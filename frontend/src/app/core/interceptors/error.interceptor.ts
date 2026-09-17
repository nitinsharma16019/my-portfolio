import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && req.url.includes('/api/admin/') && !req.url.includes('/auth/login')) {
        authService.logout();
        toast.error('Session expired. Please login again.');
      } else if (error.status === 0) {
        toast.error('Unable to connect to server. Please check your connection.');
      }
      return throwError(() => error);
    })
  );
};
