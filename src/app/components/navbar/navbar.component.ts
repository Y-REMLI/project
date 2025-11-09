import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../services/auth.service';

/**
 * Navbar Component - Dynamic navigation bar
 * 
 * Features:
 * - Shows different links based on authentication state
 * - Displays username when logged in
 * - Provides logout functionality
 * - Responsive design with Material UI
 * 
 * Public user (not logged in):
 * - Home, Contact Us
 * - Login button
 * 
 * Authenticated user:
 * - Home, Dashboard, Create Audiobook
 * - Username display
 * - Logout button
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDividerModule
  ],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  isLoggedIn: boolean = false;
  username: string = '';

  constructor(
    public authService: AuthService,
    private router: Router
  ) {
    // Listen to route changes to update auth state
    this.router.events.subscribe(() => {
      this.checkAuthStatus();
    });
  }

  ngOnInit() {
    // Check authentication status on component initialization
    this.checkAuthStatus();
  }

  /**
   * Check if user is authenticated and get username
   * This method is called on every route change to keep navbar updated
   */
  checkAuthStatus() {
    this.isLoggedIn = this.authService.isLoggedIn();
    if (this.isLoggedIn) {
      this.username = this.authService.getUsername() || 'User';
    } else {
      this.username = '';
    }
  }

  /**
   * Handle logout
   * - Clear session/token
   * - Redirect to login page
   * - Update navbar state
   */
  logout() {
    this.authService.logout();
    this.isLoggedIn = false;
    this.username = '';
    this.router.navigate(['/auth']);
  }

  /**
   * Navigate to login page
   */
  goToLogin() {
    this.router.navigate(['/auth']);
  }
}
