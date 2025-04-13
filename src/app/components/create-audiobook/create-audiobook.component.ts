import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-create-audiobook',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule
  ],
  templateUrl: './create-audiobook.component.html',
  styleUrls: ['./create-audiobook.component.css']
})
export class CreateAudiobookComponent {
  audiobookTitle: string = '';

  constructor(private router: Router) {}

  createAudiobook() {
    if (this.audiobookTitle.trim()) {
      // Here you would typically save the audiobook details
      // For now, we'll just navigate to the characters page
      this.router.navigate(['/characters']);
    }
  }
}