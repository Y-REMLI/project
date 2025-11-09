import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ChapterService, Chapter, CreateChapterRequest, UpdateChapterRequest } from '../../services/chapter.service';

export interface ChapterFormData {
  bookId: string;
  mode: 'create' | 'edit';
  chapter?: Chapter;
  existingNumbers?: number[];  // To validate unique chapter numbers
}

/**
 * ChapterFormComponent
 * 
 * Dialog form for creating and editing chapters.
 * Features:
 * - Name input (required, 1-255 characters)
 * - Description textarea (optional)
 * - Chapter number input (required, positive integer)
 */
@Component({
  selector: 'app-chapter-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './chapter-form.component.html',
  styleUrls: ['./chapter-form.component.css']
})
export class ChapterFormComponent implements OnInit {
  name: string = '';
  description: string = '';
  number: number = 1;
  
  loading = false;
  error: string | null = null;

  constructor(
    public dialogRef: MatDialogRef<ChapterFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ChapterFormData,
    private chapterService: ChapterService
  ) {}

  ngOnInit(): void {
    if (this.data.mode === 'edit' && this.data.chapter) {
      // Pre-fill form with existing chapter data
      this.name = this.data.chapter.name;
      this.description = this.data.chapter.description || '';
      this.number = this.data.chapter.number;
    } else {
      // For new chapter, suggest next available number
      if (this.data.existingNumbers && this.data.existingNumbers.length > 0) {
        this.number = Math.max(...this.data.existingNumbers) + 1;
      } else {
        this.number = 1;
      }
    }
  }

  /**
   * Validate chapter number uniqueness
   */
  isNumberTaken(): boolean {
    if (this.data.mode === 'edit' && this.data.chapter && this.number === this.data.chapter.number) {
      return false; // Same as original, OK
    }
    
    return this.data.existingNumbers?.includes(this.number) || false;
  }

  /**
   * Submit form (create or update)
   */
  onSubmit(): void {
    // Validation
    if (!this.name.trim()) {
      this.error = 'Chapter name is required';
      return;
    }

    if (this.number < 1) {
      this.error = 'Chapter number must be positive';
      return;
    }

    if (this.isNumberTaken()) {
      this.error = `Chapter number ${this.number} already exists`;
      return;
    }

    this.loading = true;
    this.error = null;

    if (this.data.mode === 'create') {
      this.createChapter();
    } else {
      this.updateChapter();
    }
  }

  /**
   * Create new chapter
   */
  private createChapter(): void {
    const request: CreateChapterRequest = {
      name: this.name.trim(),
      description: this.description.trim() || null,
      number: this.number
    };

    console.log('Creating chapter:', request);

    this.chapterService.createChapter(this.data.bookId, request).subscribe({
      next: (chapter) => {
        this.loading = false;
        console.log('✅ Chapter created:', chapter);
        this.dialogRef.close(chapter);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.detail || 'Failed to create chapter';
        console.error('❌ Error creating chapter:', err);
      }
    });
  }

  /**
   * Update existing chapter
   */
  private updateChapter(): void {
    if (!this.data.chapter) return;

    const request: UpdateChapterRequest = {
      name: this.name.trim(),
      description: this.description.trim() || null,
      number: this.number
    };

    console.log('Updating chapter:', request);

    this.chapterService.updateChapter(
      this.data.bookId,
      this.data.chapter.id,
      request
    ).subscribe({
      next: (chapter) => {
        this.loading = false;
        console.log('✅ Chapter updated:', chapter);
        this.dialogRef.close(chapter);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.detail || 'Failed to update chapter';
        console.error('❌ Error updating chapter:', err);
      }
    });
  }

  /**
   * Cancel and close dialog
   */
  onCancel(): void {
    this.dialogRef.close();
  }

  /**
   * Get dialog title based on mode
   */
  get title(): string {
    return this.data.mode === 'create' ? 'Add Chapter' : 'Edit Chapter';
  }

  /**
   * Get submit button text based on mode
   */
  get submitButtonText(): string {
    return this.data.mode === 'create' ? 'Create' : 'Update';
  }
}
