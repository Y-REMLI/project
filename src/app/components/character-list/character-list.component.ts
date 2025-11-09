import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CharacterService, Character } from '../../services/character.service';
import { VoiceService, Voice } from '../../services/voice.service';
import { CharacterFormComponent } from '../character-form/character-form.component';

/**
 * CharacterListComponent
 * 
 * Displays and manages characters for a specific audiobook.
 * Features:
 * - Table view of all characters
 * - Add new character (opens dialog)
 * - Edit existing character (opens dialog)
 * - Delete character (with confirmation)
 */
@Component({
  selector: 'app-character-list',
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
  templateUrl: './character-list.component.html',
  styleUrls: ['./character-list.component.css']
})
export class CharacterListComponent implements OnInit {
  @Input() bookId!: string;

  characters: Character[] = [];
  loading = true;
  error: string | null = null;

  displayedColumns: string[] = ['name', 'voice', 'pitch', 'volume', 'rate', 'actions'];
  
  // Cache voices for language name lookup
  voicesCache: Voice[] = [];
  voicesLoaded = false;

  constructor(
    private characterService: CharacterService,
    private voiceService: VoiceService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    console.log('🎭 CharacterListComponent - Book ID:', this.bookId);
    this.loadVoices();
    this.loadCharacters();
  }

  /**
   * Load voices for language name mapping
   */
  loadVoices(): void {
    this.voiceService.getAllVoices().subscribe({
      next: (voices) => {
        this.voicesCache = voices;
        this.voicesLoaded = true;
        console.log('✅ Voices cache loaded for language mapping');
      },
      error: (err) => {
        console.error('❌ Error loading voices cache:', err);
      }
    });
  }

  /**
   * Load characters from backend
   */
  loadCharacters(): void {
    this.loading = true;
    this.error = null;

    this.characterService.getCharacters(this.bookId).subscribe({
      next: (characters) => {
        this.characters = characters;
        this.loading = false;
        console.log('✅ Characters loaded:', characters);
      },
      error: (err) => {
        this.error = err.error?.detail || 'Failed to load characters';
        this.loading = false;
        console.error('❌ Error loading characters:', err);
        this.showSnackBar('Failed to load characters', 'error');
      }
    });
  }

  /**
   * Open dialog to add new character
   */
  openAddDialog(): void {
    const dialogRef = this.dialog.open(CharacterFormComponent, {
      width: '600px',
      data: { bookId: this.bookId, mode: 'create' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('✅ Character created:', result);
        this.loadCharacters(); // Refresh list
        this.showSnackBar('Character created successfully', 'success');
      }
    });
  }

  /**
   * Open dialog to edit existing character
   */
  openEditDialog(character: Character): void {
    const dialogRef = this.dialog.open(CharacterFormComponent, {
      width: '600px',
      data: { bookId: this.bookId, mode: 'edit', character }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('✅ Character updated:', result);
        this.loadCharacters(); // Refresh list
        this.showSnackBar('Character updated successfully', 'success');
      }
    });
  }

  /**
   * Delete character with confirmation
   */
  deleteCharacter(character: Character): void {
    const confirmed = confirm(`Are you sure you want to delete "${character.name}"?`);
    
    if (!confirmed) return;

    console.log('🗑️ Deleting character:', character.id);
    
    this.characterService.deleteCharacter(this.bookId, character.id).subscribe({
      next: () => {
        console.log('✅ Character deleted');
        this.loadCharacters(); // Refresh list
        this.showSnackBar('Character deleted successfully', 'success');
      },
      error: (err) => {
        console.error('❌ Error deleting character:', err);
        this.showSnackBar(err.error?.detail || 'Failed to delete character', 'error');
      }
    });
  }

  /**
   * Get display name for voice (with language name)
   */
  getVoiceDisplayName(voiceId: string): string {
    if (!this.voicesLoaded || this.voicesCache.length === 0) {
      return voiceId;
    }
    
    const voice = this.voicesCache.find(v => v.id === voiceId);
    if (!voice) {
      return voiceId;
    }
    
    return this.voiceService.getVoiceLanguageName(voice);
  }

  /**
   * Format pitch value for display
   */
  formatValue(value: number | undefined): string {
    return value !== undefined ? value.toFixed(1) : '1.0';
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