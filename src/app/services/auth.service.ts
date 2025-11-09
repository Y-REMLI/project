import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

interface TokenResponse {
  access_token: string;
  token_type: string;
  username: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = environment.apiUrl + '/auth';

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<TokenResponse> {
    const loginData: LoginRequest = { email, password };
    return this.http.post<TokenResponse>(`${this.baseUrl}/login`, loginData)
      .pipe(
        tap(response => {
          localStorage.setItem('access_token', response.access_token);
          localStorage.setItem('username', response.username);
        })
      );
  }

  register(username: string, email: string, password: string): Observable<TokenResponse> {
    const registerData: RegisterRequest = { username, email, password };
    return this.http.post<TokenResponse>(`${this.baseUrl}/register`, registerData)
      .pipe(
        tap(response => {
          localStorage.setItem('access_token', response.access_token);
          localStorage.setItem('username', response.username);
        })
      );
  }

  logout(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('username');
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  getUsername(): string | null {
    return localStorage.getItem('username');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  /**
   * Get current user information from backend
   * Requires valid JWT token
   */
  getUserInfo(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/api/me`);
  }
}