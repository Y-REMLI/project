import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AudiobookService, Audiobook } from '../../services/audiobook.service';
import { CreateAudiobookDialogComponent } from './create-audiobook-dialog.component';
import { EditAudiobookDialogComponent } from './edit-audiobook-dialog.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink, 
    MatButtonModule, 
    MatCardModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule,
    MatTooltipModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  audiobooks: Audiobook[] = [];
  loading = false;
  displayedColumns: string[] = ['name', 'description', 'created_at', 'actions'];

  constructor(
    private router: Router,
    private audiobookService: AudiobookService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    console.log('🔍 Dashboard ngOnInit - Loading audiobooks...');
    this.loadAudiobooks();
  }

  loadAudiobooks() {
    console.log('🔍 loadAudiobooks() called');
    this.loading = true;
    
    this.audiobookService.getAudiobooks().subscribe({
      next: (audiobooks) => {
        console.log('✅ Audiobooks loaded successfully:', audiobooks);
        console.log(`   Found ${audiobooks.length} audiobooks`);
        this.audiobooks = audiobooks;
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Error loading audiobooks:', error);
        console.error('   Status:', error.status);
        console.error('   Message:', error.message);
        console.error('   Full error:', error);
        this.snackBar.open('Failed to load audiobooks', 'Close', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(CreateAudiobookDialogComponent, {
      width: '500px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadAudiobooks(); // Reload list after creation
      }
    });
  }

  openEditDialog(audiobook: Audiobook) {
    const dialogRef = this.dialog.open(EditAudiobookDialogComponent, {
      width: '500px',
      data: audiobook
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadAudiobooks(); // Reload list after update
      }
    });
  }

  deleteAudiobook(audiobook: Audiobook) {
    console.log('🗑️ Delete button clicked for:', audiobook.name, 'ID:', audiobook.id);
    
    if (confirm(`Are you sure you want to delete "${audiobook.name}"?`)) {
      console.log('   User confirmed deletion');
      console.log('   Calling deleteAudiobook service...');
      
      this.audiobookService.deleteAudiobook(audiobook.id).subscribe({
        next: () => {
          console.log('   ✅ Delete succeeded - Audiobook removed from backend');
          this.snackBar.open('Audiobook deleted successfully', 'Close', { duration: 3000 });
          this.loadAudiobooks();
        },
        error: (error) => {
          console.error('   ❌ Delete failed:', error);
          console.error('   Status:', error.status);
          console.error('   Message:', error.message);
          this.snackBar.open('Failed to delete audiobook', 'Close', { duration: 3000 });
        }
      });
    } else {
      console.log('   User cancelled deletion');
    }
  }

  createNewAudiobook() {
    this.router.navigate(['/create-audiobook']);
  }
}