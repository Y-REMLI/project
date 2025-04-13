import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.css']
})
export class AuthComponent {
  username: string = '';
  password: string = '';
  isLogin: boolean = true;

  constructor(
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  toggleMode() {
    this.isLogin = !this.isLogin;
  }

  onSubmit() {
    if (this.isLogin) {
      if (this.username === 'Admin' && this.password === 'Admin') {
        this.router.navigate(['/dashboard']);
      } else {
        this.snackBar.open('Invalid credentials', 'Close', {
          duration: 3000
        });
      }
    } else {
      this.snackBar.open('Account created successfully', 'Close', {
        duration: 3000
      });
      this.isLogin = true;
    }
  }
}