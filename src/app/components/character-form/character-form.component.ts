import { Component, Inject, OnInit, Pipe, PipeTransform } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSliderModule } from '@angular/material/slider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CharacterService, Character, CreateCharacterRequest, UpdateCharacterRequest } from '../../services/character.service';
import { VoiceService, Voice } from '../../services/voice.service';

/**
 * Filter pipe for counting voices by language
 */
@Pipe({
  name: 'filter',
  standalone: true
})
export class FilterPipe implements PipeTransform {
  transform(items: Voice[], searchText: string, property: string): Voice[] {
    if (!items || !searchText) {
      return items;
    }
    return items.filter(item => (item as any)[property] === searchText);
  }
}

export interface CharacterFormData {
  bookId: string;
  mode: 'create' | 'edit';
  character?: Character;
}

/**
 * CharacterFormComponent
 * 
 * Dialog form for creating and editing characters.
 * Features:
 * - Name input (required)
 * - Voice selection dropdown
 * - Pitch slider (0.5 - 2.0)
 * - Volume slider (0.0 - 1.0)
 * - Rate slider (0.5 - 2.0)
 */
@Component({
  selector: 'app-character-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatSliderModule,
    MatProgressSpinnerModule,
    FilterPipe
  ],
  templateUrl: './character-form.component.html',
  styleUrls: ['./character-form.component.css']
})
export class CharacterFormComponent implements OnInit {
  name: string = '';
  voice: string = '';
  pitch: number = 1.0;
  volume: number = 1.0;
  rate: number = 1.0;
  
  loading = false;
  loadingVoices = true;
  error: string | null = null;

  // Dynamic voices from backend
  allVoices: Voice[] = [];
  filteredVoices: Voice[] = [];
  availableLanguages: string[] = [];
  selectedLanguage: string = 'all';

  constructor(
    public dialogRef: MatDialogRef<CharacterFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CharacterFormData,
    private characterService: CharacterService,
    private voiceService: VoiceService
  ) {}

  ngOnInit(): void {
    // Load voices from backend
    this.loadVoices();

    if (this.data.mode === 'edit' && this.data.character) {
      // Pre-fill form with existing character data
      this.name = this.data.character.name;
      this.voice = this.data.character.voice;
      this.pitch = this.data.character.pitch;
      this.volume = this.data.character.volume;
      this.rate = this.data.character.rate || 1.0;
    }
  }

  /**
   * Load voices dynamically from backend
   */
  private loadVoices(): void {
    this.loadingVoices = true;
    this.voiceService.getAllVoices().subscribe({
      next: (voices) => {
        this.allVoices = voices;
        this.filteredVoices = voices;
        
        // Extract unique languages
        this.availableLanguages = this.voiceService.getUniqueLanguages(voices);
        
        // Set default voice if creating new character
        if (this.data.mode === 'create' && !this.voice && voices.length > 0) {
          // Try to find an English voice by default
          const englishVoice = voices.find(v => v.language === 'en');
          this.voice = englishVoice?.id || voices[0].id;
        }
        
        this.loadingVoices = false;
        console.log(`✅ Loaded ${voices.length} voices, ${this.availableLanguages.length} languages`);
      },
      error: (err) => {
        this.loadingVoices = false;
        this.error = 'Failed to load voices';
        console.error('❌ Error loading voices:', err);
      }
    });
  }

  /**
   * Filter voices by selected language
   */
  onLanguageChange(): void {
    console.log(`🔍 Filtering voices by language: ${this.selectedLanguage}`);
    
    if (this.selectedLanguage === 'all') {
      this.filteredVoices = this.allVoices;
    } else {
      this.filteredVoices = this.allVoices.filter(
        voice => voice.language === this.selectedLanguage
      );
    }
    
    console.log(`✅ Filtered to ${this.filteredVoices.length} voices`);
    
    // If current voice is not in filtered list, clear selection
    if (!this.filteredVoices.find(v => v.id === this.voice)) {
      this.voice = this.filteredVoices.length > 0 ? this.filteredVoices[0].id : '';
    }
  }

  /**
   * Get display name for voice (includes provider)
   */
  getVoiceDisplayName(voice: Voice): string {
    return `${voice.name} [${voice.provider}]`;
  }

  /**
   * Format slider values for display
   */
  formatPitch(value: number): string {
    return value.toFixed(1);
  }

  formatVolume(value: number): string {
    return value.toFixed(1);
  }

  formatRate(value: number): string {
    return value.toFixed(1);
  }

  /**
   * Submit form (create or update)
   */
  onSubmit(): void {
    if (!this.name.trim()) {
      this.error = 'Name is required';
      return;
    }

    if (!this.voice) {
      this.error = 'Voice is required';
      return;
    }

    this.loading = true;
    this.error = null;

    if (this.data.mode === 'create') {
      this.createCharacter();
    } else {
      this.updateCharacter();
    }
  }

  /**
   * Create new character
   */
  private createCharacter(): void {
    const request: CreateCharacterRequest = {
      name: this.name.trim(),
      voice: this.voice,
      pitch: this.pitch,
      volume: this.volume,
      rate: this.rate
    };

    console.log('Creating character:', request);

    this.characterService.createCharacter(this.data.bookId, request).subscribe({
      next: (character) => {
        this.loading = false;
        console.log('✅ Character created:', character);
        this.dialogRef.close(character);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.detail || 'Failed to create character';
        console.error('❌ Error creating character:', err);
      }
    });
  }

  /**
   * Update existing character
   */
  private updateCharacter(): void {
    if (!this.data.character) return;

    const request: UpdateCharacterRequest = {
      name: this.name.trim(),
      voice: this.voice,
      pitch: this.pitch,
      volume: this.volume,
      rate: this.rate
    };

    console.log('Updating character:', request);

    this.characterService.updateCharacter(
      this.data.bookId,
      this.data.character.id,
      request
    ).subscribe({
      next: (character) => {
        this.loading = false;
        console.log('✅ Character updated:', character);
        this.dialogRef.close(character);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.detail || 'Failed to update character';
        console.error('❌ Error updating character:', err);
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
    return this.data.mode === 'create' ? 'Add Character' : 'Edit Character';
  }

  /**
   * Get submit button text based on mode
   */
  get submitButtonText(): string {
    return this.data.mode === 'create' ? 'Create' : 'Update';
  }
}
