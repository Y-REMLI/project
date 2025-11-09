import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth.service';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    HttpClientModule
  ],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.css']
})
export class AuthComponent {
  // Form fields
  username: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  
  // UI state
  isLogin: boolean = true;
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private snackBar: MatSnackBar,
    private authService: AuthService
  ) {}

  toggleMode() {
    this.isLogin = !this.isLogin;
  }

  onSubmit() {
    // Validate all fields are filled
    if (this.isLogin) {
      if (!this.email || !this.password) {
        this.snackBar.open('Please fill in all fields', 'Close', {
          duration: 3000
        });
        return;
      }
    } else {
      // Registration validation
      if (!this.username || !this.email || !this.password || !this.confirmPassword) {
        this.snackBar.open('Please fill in all fields', 'Close', {
          duration: 3000
        });
        return;
      }

      // Validate username format (3-20 chars, alphanumeric + underscore)
      const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
      if (!usernameRegex.test(this.username)) {
        this.snackBar.open('Username must be 3-20 characters (letters, numbers, underscore only)', 'Close', {
          duration: 4000
        });
        return;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(this.email)) {
        this.snackBar.open('Please enter a valid email address', 'Close', {
          duration: 3000
        });
        return;
      }

      // Validate password length
      if (this.password.length < 8) {
        this.snackBar.open('Password must be at least 8 characters', 'Close', {
          duration: 3000
        });
        return;
      }

      // Validate passwords match
      if (this.password !== this.confirmPassword) {
        this.snackBar.open('Passwords do not match', 'Close', {
          duration: 3000
        });
        return;
      }
    }

    this.isLoading = true;

    if (this.isLogin) {
      // Login - can use email or username
      this.authService.login(this.email, this.password).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.snackBar.open(`Welcome back, ${response.username}!`, 'Close', {
            duration: 3000
          });
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          this.isLoading = false;
          const errorMessage = error?.error?.detail || 'Login failed';
          this.snackBar.open(errorMessage, 'Close', {
            duration: 3000
          });
        }
      });
    } else {
      // Register - create new account
      this.authService.register(this.username, this.email, this.password).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.snackBar.open(`Account created successfully! Welcome, ${response.username}!`, 'Close', {
            duration: 4000
          });
          // Redirect to dashboard after successful registration
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          this.isLoading = false;
          const errorMessage = error?.error?.detail || 'Registration failed';
          this.snackBar.open(errorMessage, 'Close', {
            duration: 3000
          });
        }
      });
    }
  }
}