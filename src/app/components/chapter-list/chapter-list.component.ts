import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ChapterService, Chapter } from '../../services/chapter.service';
import { ChapterFormComponent } from '../chapter-form/chapter-form.component';

/**
 * ChapterListComponent
 * 
 * Displays and manages chapters for a specific audiobook.
 * Features:
 * - Table view of all chapters (ordered by number)
 * - Add new chapter (opens dialog)
 * - Edit existing chapter (opens dialog)
 * - Delete chapter (with confirmation)
 */
@Component({
  selector: 'app-chapter-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSnackBarModule,
    MatTooltipModule
  ],
  templateUrl: './chapter-list.component.html',
  styleUrls: ['./chapter-list.component.css']
})
export class ChapterListComponent implements OnInit {
  @Input() bookId!: string;

  chapters: Chapter[] = [];
  loading = true;
  error: string | null = null;

  displayedColumns: string[] = ['number', 'name', 'description', 'actions'];

  constructor(
    private chapterService: ChapterService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('📖 ChapterListComponent - Book ID:', this.bookId);
    this.loadChapters();
  }

  /**
   * Load chapters from backend
   */
  loadChapters(): void {
    this.loading = true;
    this.error = null;

    this.chapterService.getChapters(this.bookId).subscribe({
      next: (chapters) => {
        this.chapters = chapters;
        this.loading = false;
        console.log('✅ Chapters loaded:', chapters);
      },
      error: (err) => {
        this.error = err.error?.detail || 'Failed to load chapters';
        this.loading = false;
        console.error('❌ Error loading chapters:', err);
        this.showSnackBar('Failed to load chapters', 'error');
      }
    });
  }

  /**
   * Get list of existing chapter numbers for validation
   */
  getExistingNumbers(): number[] {
    return this.chapters.map(ch => ch.number);
  }

  /**
   * Open dialog to add new chapter
   */
  openAddDialog(): void {
    const dialogRef = this.dialog.open(ChapterFormComponent, {
      width: '600px',
      data: { 
        bookId: this.bookId, 
        mode: 'create',
        existingNumbers: this.getExistingNumbers()
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('✅ Chapter created:', result);
        this.loadChapters(); // Refresh list
        this.showSnackBar('Chapter created successfully', 'success');
      }
    });
  }

  /**
   * Open dialog to edit existing chapter
   */
  openEditDialog(chapter: Chapter): void {
    const dialogRef = this.dialog.open(ChapterFormComponent, {
      width: '600px',
      data: { 
        bookId: this.bookId, 
        mode: 'edit', 
        chapter,
        existingNumbers: this.getExistingNumbers()
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('✅ Chapter updated:', result);
        this.loadChapters(); // Refresh list
        this.showSnackBar('Chapter updated successfully', 'success');
      }
    });
  }

  /**
   * Delete chapter with confirmation
   */
  deleteChapter(chapter: Chapter): void {
    const confirmed = confirm(`Are you sure you want to delete "Chapter ${chapter.number}: ${chapter.name}"?`);
    
    if (!confirmed) return;

    console.log('🗑️ Deleting chapter:', chapter.id);
    
    this.chapterService.deleteChapter(this.bookId, chapter.id).subscribe({
      next: () => {
        console.log('✅ Chapter deleted');
        this.loadChapters(); // Refresh list
        this.showSnackBar('Chapter deleted successfully', 'success');
      },
      error: (err) => {
        console.error('❌ Error deleting chapter:', err);
        this.showSnackBar(err.error?.detail || 'Failed to delete chapter', 'error');
      }
    });
  }

  /**
   * Open Script Processor for the selected chapter
   * Navigates to /books/:bookId/chapters/:chapterId/script
   */
  openScript(chapter: Chapter): void {
    console.log('📝 Opening script processor for chapter:', chapter);
    this.router.navigate(['/books', this.bookId, 'chapters', chapter.id, 'script']);
  }

  /**
   * Truncate description for table display
   */
  truncateDescription(description: string | null, maxLength: number = 100): string {
    if (!description) return '—';
    if (description.length <= maxLength) return description;
    return description.substring(0, maxLength) + '...';
  }

  /**
   * Show snackbar notification
   */
  private showSnackBar(message: string, type: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: type === 'success' ? ['success-snackbar'] : ['error-snackbar']
    });
  }
}
