import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ScriptLine {
  order: number;
  text: string;
  character_id?: string;
  pitch: number;
  rate: number;
  volume: number;
}

export interface Script {
  id: string;
  user_id: string;
  chapter_id: string;
  lines: ScriptLine[];
  created_at: string;
  updated_at: string;
}

export interface ScriptUpdate {
  lines: ScriptLine[];
}

export interface AudioGenerationResponse {
  success: boolean;
  audio_url?: string;
  duration?: number;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class ScriptService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Upload a .txt file and parse it into script lines
   */
  uploadScript(bookId: string, chapterId: string, file: File): Observable<Script> {
    const formData = new FormData();
    formData.append('file', file);

    console.log(`📤 Uploading script for chapter ${chapterId}:`, file.name);
    
    return this.http.post<Script>(
      `${this.apiUrl}/api/books/${bookId}/chapters/${chapterId}/script/upload`,
      formData
    );
  }

  /**
   * Get the script data for a specific chapter
   */
  getScript(bookId: string, chapterId: string): Observable<Script> {
    console.log(`📥 Fetching script for chapter ${chapterId}`);
    
    return this.http.get<Script>(
      `${this.apiUrl}/api/books/${bookId}/chapters/${chapterId}/script`
    );
  }

  /**
   * Update script data (e.g., after character assignment or editing)
   */
  updateScript(bookId: string, chapterId: string, update: ScriptUpdate): Observable<Script> {
    console.log(`💾 Updating script for chapter ${chapterId}:`, update);
    
    return this.http.put<Script>(
      `${this.apiUrl}/api/books/${bookId}/chapters/${chapterId}/script`,
      update
    );
  }

  /**
   * Generate audio file for the entire chapter based on script data
   */
  generateAudio(bookId: string, chapterId: string): Observable<AudioGenerationResponse> {
    console.log(`🎵 Generating audio for chapter ${chapterId}`);
    
    return this.http.post<AudioGenerationResponse>(
      `${this.apiUrl}/api/books/${bookId}/chapters/${chapterId}/generate_audio`,
      {}
    );
  }
}
