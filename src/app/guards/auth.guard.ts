import { inject } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Auth Guard - Protects routes that require authentication
 * 
 * Usage: Add to route definition in app.routes.ts
 * { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] }
 * 
 * How it works:
 * 1. Checks if user has a valid JWT token in localStorage
 * 2. If authenticated (token exists), allows access to the route
 * 3. If not authenticated (no token), redirects to login page
 * 4. Saves the attempted URL so user can be redirected back after login
 * 
 * CRITICAL: This guard must be added to ALL protected routes!
 */
export const authGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Check if user is logged in (has valid token)
  const isLoggedIn = authService.isLoggedIn();
  
  console.log(`[AuthGuard] Checking access to: ${state.url}`);
  console.log(`[AuthGuard] Is logged in: ${isLoggedIn}`);

  if (isLoggedIn) {
    // User is authenticated, allow access
    console.log(`[AuthGuard] Access granted to: ${state.url}`);
    return true;
  }

  // User is not authenticated, redirect to login
  console.log(`[AuthGuard] Access denied. Redirecting to login...`);
  console.log(`[AuthGuard] Will return to: ${state.url} after login`);
  
  // Navigate to login page with return URL
  router.navigate(['/auth'], { 
    queryParams: { returnUrl: state.url } 
  });
  
  return false;
};
