import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CharacterService, Character } from '../../services/character.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-script-processor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './script-processor.component.html',
  styleUrls: ['./script-processor.component.css']
})
export class ScriptProcessorComponent implements OnInit {
  bookId!: string;
  chapterId!: string;
  
  scriptContent: string = '';
  scriptLines: string[] = [];
  lineCharacters: string[] = [];
  lineTypes: string[] = [];
  lineEmotions: string[] = [];
  fileName: string = '';
  role: string = '';
  selectedLine: number = -1;
  inputMode: 'file' | 'text' = 'file';
  synth = window.speechSynthesis;
  isPlaying: boolean = false;
  currentPlayingLine: number = -1;
  characters: Character[] = [];
  isGeneratingAudio: boolean = false;
  isSaving: boolean = false;
  isLoading: boolean = false;
  isLoadingAudioStatus: boolean = false;
  successMessage: string = '';
  audioContext: AudioContext | null = null;
  generatedAudioUrl: string = '';
  audioDuration: number = 0;
  hasExistingAudio: boolean = false;
  lastAudioGenerated: string = '';
  
  constructor(
    private characterService: CharacterService,
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    // Get bookId and chapterId from route params
    this.route.paramMap.subscribe(params => {
      this.bookId = params.get('bookId')!;
      this.chapterId = params.get('chapterId')!;
      
      console.log('📖 ScriptProcessorComponent - Book ID:', this.bookId, 'Chapter ID:', this.chapterId);
      
      if (this.bookId && this.chapterId) {
        this.loadCharacters();
        this.loadScript();
        this.loadAudioStatus();
      }
    });
  }

  loadCharacters() {
    this.characterService.getCharacters(this.bookId).subscribe({
      next: (characters) => {
        this.characters = characters;
        console.log('✅ Loaded characters:', characters.length);
      },
      error: (error) => {
        console.error('❌ Error loading characters:', error);
      }
    });
  }

  loadAudioStatus() {
    this.isLoadingAudioStatus = true;
    const url = `${environment.apiUrl}/api/books/${this.bookId}/chapters/${this.chapterId}/audio_status`;
    
    console.log('🔍 Loading audio status from:', url);
    
    this.http.get<any>(url).subscribe({
      next: (response) => {
        this.isLoadingAudioStatus = false;
        
        console.log('📥 Audio status response:', response);
        
        if (response.has_audio && response.audio_url) {
          this.hasExistingAudio = true;
          // Add cache-busting timestamp to force browser reload
          const timestamp = new Date().getTime();
          this.generatedAudioUrl = `${environment.apiUrl}${response.audio_url}?t=${timestamp}`;
          this.audioDuration = response.duration || 0;
          this.lastAudioGenerated = response.last_generated || '';
          
          console.log('✅ Loaded existing audio:', {
            hasExistingAudio: this.hasExistingAudio,
            generatedAudioUrl: this.generatedAudioUrl,
            duration: this.audioDuration,
            lastGenerated: this.lastAudioGenerated
          });
        } else {
          this.hasExistingAudio = false;
          console.log('ℹ️ No existing audio found for this chapter');
        }
      },
      error: (error) => {
        this.isLoadingAudioStatus = false;
        console.log('⚠️ Audio status error:', error.status, error.message);
        if (error.status !== 404) {
          console.error('❌ Error loading audio status:', error);
        }
      }
    });
  }

  loadScript() {
    this.isLoading = true;
    const url = `${environment.apiUrl}/api/books/${this.bookId}/chapters/${this.chapterId}/script`;
    
    this.http.get<any>(url).subscribe({
      next: (response) => {
        if (response && response.lines && response.lines.length > 0) {
          console.log('✅ Loading saved script with', response.lines.length, 'lines');
          
          // Populate arrays from saved script
          this.scriptLines = [];
          this.lineCharacters = [];
          this.lineTypes = [];
          this.lineEmotions = [];
          
          response.lines.forEach((line: any) => {
            this.scriptLines.push(line.text || '');
            this.lineCharacters.push(line.character_id || '');
            this.lineTypes.push(line.line_type || 'DIALOGUE');
            this.lineEmotions.push(line.emotion || 'NEUTRAL');
          });
          
          this.isLoading = false;
          console.log('✅ Script restored:', {
            lines: this.scriptLines.length,
            characters: this.lineCharacters.filter(c => c).length,
            types: this.lineTypes.length,
            emotions: this.lineEmotions.length
          });
        } else {
          // No script found or empty
          console.log('ℹ️ No saved script found');
          this.isLoading = false;
        }
      },
      error: (error) => {
        // Script doesn't exist yet - this is normal for new chapters
        if (error.status === 404) {
          console.log('ℹ️ No saved script found (new chapter)');
        } else {
          console.error('❌ Error loading script:', error);
        }
        this.isLoading = false;
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.fileName = file.name;
      const reader = new FileReader();
      reader.onload = (e) => {
        this.processText(e.target?.result as string);
      };
      reader.readAsText(file);
    }
  }

  processText(text: string) {
    this.scriptContent = text;
    this.scriptLines = this.scriptContent.split('\n').filter(line => line.trim());
    this.lineCharacters = new Array(this.scriptLines.length).fill('');
    this.lineTypes = new Array(this.scriptLines.length).fill('DIALOGUE');
    this.lineEmotions = new Array(this.scriptLines.length).fill('NEUTRAL');
  }

  onPastedText() {
    this.fileName = 'pasted-text.txt';
    this.processText(this.scriptContent);
  }

  trackByIndex(index: number, item: any): number {
    return index;
  }

  updateLine(index: number) {
    this.selectedLine = index;
  }

  moveLine(index: number, direction: 'up' | 'down') {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= this.scriptLines.length) return;

    // Move the line
    [this.scriptLines[index], this.scriptLines[newIndex]] = 
    [this.scriptLines[newIndex], this.scriptLines[index]];

    // Move associated data
    [this.lineCharacters[index], this.lineCharacters[newIndex]] = 
    [this.lineCharacters[newIndex], this.lineCharacters[index]];

    [this.lineTypes[index], this.lineTypes[newIndex]] = 
    [this.lineTypes[newIndex], this.lineTypes[index]];

    [this.lineEmotions[index], this.lineEmotions[newIndex]] = 
    [this.lineEmotions[newIndex], this.lineEmotions[index]];
  }

  deleteLine(index: number) {
    if (confirm('Are you sure you want to delete this line?')) {
      this.scriptLines.splice(index, 1);
      this.lineCharacters.splice(index, 1);
      this.lineTypes.splice(index, 1);
      this.lineEmotions.splice(index, 1);
    }
  }

  addNewLineAfter(index: number) {
    this.scriptLines.splice(index + 1, 0, '');
    this.lineCharacters.splice(index + 1, 0, '');
    this.lineTypes.splice(index + 1, 0, 'DIALOGUE');
    this.lineEmotions.splice(index + 1, 0, 'NEUTRAL');
    this.selectedLine = index + 1;
  }

  getTextareaRows(text: string): number {
    const lines = text.split('\n').length;
    return Math.max(1, Math.min(5, lines));
  }

  adjustTextareaHeight(event: Event) {
    const textarea = event.target as HTMLTextAreaElement;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  }

  updateFromEditableScript() {
    // Ensure all arrays are synchronized
    while (this.lineCharacters.length < this.scriptLines.length) {
      this.lineCharacters.push('');
      this.lineTypes.push('DIALOGUE');
      this.lineEmotions.push('NEUTRAL');
    }
    while (this.lineCharacters.length > this.scriptLines.length) {
      this.lineCharacters.pop();
      this.lineTypes.pop();
      this.lineEmotions.pop();
    }
  }

  isProcessingComplete(): boolean {
    return this.lineCharacters.every(char => char !== '');
  }

  getCharacterById(id: string): Character | undefined {
    return this.characters.find(char => char.id === id);
  }

  async playLine(index: number) {
    if (this.isPlaying) {
      this.synth.cancel();
      this.isPlaying = false;
      this.currentPlayingLine = -1;
      return;
    }

    const characterId = this.lineCharacters[index];
    if (!characterId) {
      alert('Please select a character for this line first.');
      return;
    }

    const character = this.getCharacterById(characterId);
    if (!character) {
      alert('Character not found.');
      return;
    }

    this.isPlaying = true;
    this.currentPlayingLine = index;

    const utterance = new SpeechSynthesisUtterance(this.scriptLines[index]);
    utterance.pitch = character.pitch || 1.0;
    utterance.rate = character.rate || 1.0;
    utterance.volume = character.volume || 1.0;

    const voices = this.synth.getVoices();
    const voice = voices.find(v => v.name === character.voice);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = () => {
      this.isPlaying = false;
      this.currentPlayingLine = -1;
    };

    this.synth.speak(utterance);
  }

  stopPlayback() {
    if (this.isPlaying) {
      this.synth.cancel();
      this.isPlaying = false;
      this.currentPlayingLine = -1;
    }
  }

  saveScript() {
    if (!this.isProcessingComplete()) {
      alert('Please assign characters to all lines before saving.');
      return;
    }

    this.isSaving = true;
    this.successMessage = '';

    // Prepare script data
    const scriptData = {
      lines: this.scriptLines.map((text, index) => ({
        order: index + 1,
        text: text,
        character_id: this.lineCharacters[index],
        line_type: this.lineTypes[index],
        emotion: this.lineEmotions[index],
        pitch: 1.0,
        rate: 1.0,
        volume: 1.0
      }))
    };

    console.log('💾 Saving script:', scriptData);

    // Save to backend
    const url = `${environment.apiUrl}/api/books/${this.bookId}/chapters/${this.chapterId}/script`;
    
    this.http.put(url, scriptData).subscribe({
      next: (response: any) => {
        this.isSaving = false;
        this.successMessage = '✓ Script saved successfully!';
        console.log('✅ Script saved:', response);
        
        // Clear success message after 3 seconds
        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      },
      error: (error) => {
        this.isSaving = false;
        console.error('❌ Error saving script:', error);
        alert('Error saving script. Please try again.');
      }
    });
  }

  generateAudio() {
    if (!this.isProcessingComplete()) {
      alert('Please assign characters to all lines before generating audio.');
      return;
    }

    // Set loading state
    this.isGeneratingAudio = true;
    this.isSaving = true;
    this.successMessage = 'Saving script...';

    console.log('💾 Auto-saving script before audio generation...');

    // Step 1: Save the script first to ensure database has latest version
    const scriptData = {
      lines: this.scriptLines.map((text, index) => ({
        order: index + 1,
        text: text,
        character_id: this.lineCharacters[index],
        line_type: this.lineTypes[index],
        emotion: this.lineEmotions[index],
        pitch: 1.0,
        rate: 1.0,
        volume: 1.0
      }))
    };

    const saveUrl = `${environment.apiUrl}/api/books/${this.bookId}/chapters/${this.chapterId}/script`;
    
    // Save script first
    this.http.put(saveUrl, scriptData).subscribe({
      next: (saveResponse: any) => {
        console.log('✅ Script saved successfully, now generating audio...');
        this.isSaving = false;
        this.successMessage = 'Generating audio...';

        // Step 2: Now generate audio using the saved script
        this.performAudioGeneration();
      },
      error: (saveError) => {
        this.isGeneratingAudio = false;
        this.isSaving = false;
        this.successMessage = '';
        console.error('❌ Error saving script:', saveError);
        
        // Provide detailed error message
        const errorMsg = saveError.error?.detail || saveError.message || 'Unknown error';
        alert(`Failed to save script before generating audio.\n\nError: ${errorMsg}\n\nPlease try again.`);
      }
    });
  }

  private performAudioGeneration(forceRegenerate: boolean = false) {
    const mode = forceRegenerate ? 'FULL REGENERATION' : 'incremental compilation';
    console.log(`🎵 Starting ${mode} for chapter:`, this.chapterId);

    // Call backend to generate audio with force parameter
    const url = `${environment.apiUrl}/api/books/${this.bookId}/chapters/${this.chapterId}/generate_audio?force=${forceRegenerate}`;
    
    this.http.post(url, {}).subscribe({
      next: (response: any) => {
        this.isGeneratingAudio = false;
        
        if (response.success) {
          // Update audio URL with cache-busting timestamp to force reload
          const timestamp = new Date().getTime();
          this.generatedAudioUrl = `${environment.apiUrl}${response.audio_url}?t=${timestamp}`;
          this.audioDuration = response.duration;
          this.hasExistingAudio = true;
          
          // Format duration
          const minutes = Math.floor(response.duration / 60);
          const seconds = Math.floor(response.duration % 60);
          const durationStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
          
          // Show success message with regeneration details
          const modeLabel = forceRegenerate ? 'regenerated' : 'compiled';
          this.successMessage = response.message || `✓ Audio ${modeLabel} successfully! Duration: ${durationStr}`;
          
          console.log(`✅ Audio ${modeLabel}:`, {
            url: response.audio_url,
            duration: response.duration,
            regenerated: response.regenerated_lines || 0,
            total: response.total_lines || 0,
            wasFullRegeneration: forceRegenerate
          });
          
          // Clear success message after 5 seconds
          setTimeout(() => {
            this.successMessage = '';
          }, 5000);
        } else {
          const errorMsg = response.message || 'Failed to generate audio.';
          this.successMessage = '';
          alert(errorMsg);
        }
      },
      error: (error) => {
        this.isGeneratingAudio = false;
        this.successMessage = '';
        console.error('❌ Error generating audio:', error);
        
        // Provide detailed error message
        let errorMsg = 'Error generating audio.';
        
        if (error.error?.detail) {
          errorMsg += `\n\nDetails: ${error.error.detail}`;
        } else if (error.status === 400) {
          errorMsg += '\n\nPossible issues:\n- Missing character voice assignments\n- Invalid character data';
        } else if (error.status === 404) {
          errorMsg += '\n\nScript not found. Please save the script first.';
        } else if (error.status === 500) {
          errorMsg += '\n\nServer error. Check backend logs for details.';
        }
        
        alert(errorMsg);
      }
    });
  }

  regenerateAllAudio() {
    if (!confirm('Regenerate all audio files for this chapter?\n\nThis will rebuild all lines regardless of changes. Continue?')) {
      return;
    }

    if (!this.isProcessingComplete()) {
      alert('Please assign characters to all lines before regenerating audio.');
      return;
    }

    // Set loading state
    this.isGeneratingAudio = true;
    this.isSaving = true;
    this.successMessage = 'Saving script...';

    console.log('🔄 Starting full regeneration...');

    // Step 1: Save the script first
    const scriptData = {
      lines: this.scriptLines.map((text, index) => ({
        order: index + 1,
        text: text,
        character_id: this.lineCharacters[index],
        line_type: this.lineTypes[index],
        emotion: this.lineEmotions[index],
        pitch: 1.0,
        rate: 1.0,
        volume: 1.0
      }))
    };

    const saveUrl = `${environment.apiUrl}/api/books/${this.bookId}/chapters/${this.chapterId}/script`;
    
    this.http.put(saveUrl, scriptData).subscribe({
      next: (saveResponse: any) => {
        console.log('✅ Script saved successfully, now regenerating all audio...');
        this.isSaving = false;
        this.successMessage = 'Regenerating all audio...';

        // Step 2: Force full regeneration
        this.performAudioGeneration(true);  // true = force regenerate
      },
      error: (saveError) => {
        this.isGeneratingAudio = false;
        this.isSaving = false;
        this.successMessage = '';
        console.error('❌ Error saving script:', saveError);
        
        const errorMsg = saveError.error?.detail || saveError.message || 'Unknown error';
        alert(`Failed to save script before regenerating audio.\n\nError: ${errorMsg}\n\nPlease try again.`);
      }
    });
  }

  downloadAudio() {
    if (!this.generatedAudioUrl) {
      alert('No audio file available. Please generate audio first.');
      return;
    }

    // Create a temporary anchor element to trigger download
    const link = document.createElement('a');
    link.href = this.generatedAudioUrl;
    link.download = `chapter_${this.chapterId}_audio.mp3`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  goBack() {
    // Navigate back to workspace chapters tab
    this.router.navigate(['/workspace', this.bookId]);
  }
}