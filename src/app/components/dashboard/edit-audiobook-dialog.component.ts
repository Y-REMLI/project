import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AudiobookService, Audiobook } from '../../services/audiobook.service';

@Component({
  selector: 'app-edit-audiobook-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule
  ],
  template: `
    <h2 mat-dialog-title>Edit Audiobook</h2>
    <mat-dialog-content>
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Name</mat-label>
          <input matInput formControlName="name" placeholder="Enter audiobook name" required>
          <mat-error *ngIf="form.get('name')?.hasError('required')">
            Name is required
          </mat-error>
          <mat-error *ngIf="form.get('name')?.hasError('maxlength')">
            Name cannot exceed 255 characters
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description</mat-label>
          <textarea 
            matInput 
            formControlName="description" 
            placeholder="Enter audiobook description (optional)"
            rows="4">
          </textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button 
        mat-raised-button 
        color="primary" 
        (click)="onUpdate()"
        [disabled]="!form.valid || loading">
        {{ loading ? 'Updating...' : 'Update' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }
    mat-dialog-content {
      min-width: 400px;
      padding: 20px;
    }
  `]
})
export class EditAudiobookDialogComponent {
  form: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<EditAudiobookDialogComponent>,
    private audiobookService: AudiobookService,
    private snackBar: MatSnackBar,
    @Inject(MAT_DIALOG_DATA) public audiobook: Audiobook
  ) {
    this.form = this.fb.group({
      name: [audiobook.name, [Validators.required, Validators.maxLength(255)]],
      description: [audiobook.description || '']
    });
  }

  onUpdate() {
    if (this.form.valid) {
      this.loading = true;
      this.audiobookService.updateAudiobook(this.audiobook.id, this.form.value).subscribe({
        next: (audiobook) => {
          this.snackBar.open('Audiobook updated successfully!', 'Close', { duration: 3000 });
          this.dialogRef.close(audiobook);
        },
        error: (error) => {
          console.error('Error updating audiobook:', error);
          this.snackBar.open('Failed to update audiobook', 'Close', { duration: 3000 });
          this.loading = false;
        }
      });
    }
  }

  onCancel() {
    this.dialogRef.close();
  }
}
