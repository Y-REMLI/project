import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * Authentication Interceptor
 * 
 * Responsibilities:
 * 1. Automatically adds JWT token to all HTTP requests
 * 2. Handles 401 Unauthorized errors by redirecting to login
 * 3. Cleans up invalid tokens
 * 
 * How it works:
 * - Before request: Adds "Authorization: Bearer <token>" header if token exists
 * - After response: If 401 error, logout user and redirect to login
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();
  
  // Clone request and add authorization header if token exists
  let clonedRequest = req;
  if (token) {
    clonedRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }
  
  // Handle the request and catch 401 errors
  return next(clonedRequest).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        // Token is invalid or expired
        console.log('401 Unauthorized - Redirecting to login');
        
        // Clear invalid token
        authService.logout();
        
        // Redirect to login page
        router.navigate(['/auth'], {
          queryParams: { returnUrl: router.url }
        });
      }
      
      // Re-throw the error so components can handle it too
      return throwError(() => error);
    })
  );
};