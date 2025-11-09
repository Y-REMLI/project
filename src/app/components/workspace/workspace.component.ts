import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { CharacterListComponent } from '../character-list/character-list.component';
import { ChapterListComponent } from '../chapter-list/chapter-list.component';
import { AudiobookService, Audiobook } from '../../services/audiobook.service';

/**
 * WorkspaceComponent
 * 
 * Main workspace for an audiobook. Contains:
 * - Audiobook details header
 * - Tabbed interface for Characters and Chapters
 * - Script processor panel (future)
 */
@Component({
  selector: 'app-workspace',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    MatIconModule,
    CharacterListComponent,
    ChapterListComponent
  ],
  templateUrl: './workspace.component.html',
  styleUrls: ['./workspace.component.css']
})
export class WorkspaceComponent implements OnInit {
  bookId: string | null = null;
  audiobook: Audiobook | null = null;
  loading = true;
  error: string | null = null;
  selectedTabIndex = 0;  // Track selected tab for animations

  constructor(
    private route: ActivatedRoute,
    private audiobookService: AudiobookService
  ) {}

  ngOnInit(): void {
    // Get bookId from route params
    this.route.paramMap.subscribe(params => {
      this.bookId = params.get('bookId');
      console.log('📖 WorkspaceComponent - Book ID:', this.bookId);
      
      if (this.bookId) {
        this.loadAudiobook();
      } else {
        this.error = 'No audiobook ID provided';
        this.loading = false;
      }
    });
  }

  /**
   * Load audiobook details from backend
   */
  private loadAudiobook(): void {
    if (!this.bookId) return;

    this.loading = true;
    this.error = null;

    this.audiobookService.getAudiobook(this.bookId).subscribe({
      next: (audiobook) => {
        this.audiobook = audiobook;
        this.loading = false;
        console.log('✅ Audiobook loaded:', audiobook);
      },
      error: (err) => {
        this.error = err.error?.detail || 'Failed to load audiobook';
        this.loading = false;
        console.error('❌ Error loading audiobook:', err);
      }
    });
  }
}
