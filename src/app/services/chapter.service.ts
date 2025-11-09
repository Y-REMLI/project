import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

/**
 * Chapter model matching backend ChapterResponse
 */
export interface Chapter {
  id: string;
  name: string;
  description: string | null;
  number: number;
  book_id: string;
  user_id: string;
  created_at: string;
  updated_at?: string;
}

/**
 * Create chapter request model
 */
export interface CreateChapterRequest {
  name: string;
  description?: string | null;
  number: number;
}

/**
 * Update chapter request model
 */
export interface UpdateChapterRequest {
  name?: string;
  description?: string | null;
  number?: number;
}

/**
 * ChapterService
 * 
 * Handles all chapter CRUD operations for audiobooks.
 * All requests automatically include JWT token via authInterceptor.
 */
@Injectable({
  providedIn: 'root'
})
export class ChapterService {
  private apiUrl = `${environment.apiUrl}/api/books`;

  constructor(private http: HttpClient) { }

  /**
   * Get all chapters for a specific audiobook
   * 
   * @param bookId - Audiobook UUID
   * @returns Observable of chapter array, sorted by chapter number
   */
  getChapters(bookId: string): Observable<Chapter[]> {
    const url = `${this.apiUrl}/${bookId}/chapters`;
    console.log('🔍 ChapterService.getChapters() - URL:', url);
    return this.http.get<Chapter[]>(url);
  }

  /**
   * Get a single chapter by ID
   * 
   * @param bookId - Audiobook UUID
   * @param chapterId - Chapter UUID
   * @returns Observable of single chapter
   */
  getChapter(bookId: string, chapterId: string): Observable<Chapter> {
    const url = `${this.apiUrl}/${bookId}/chapters/${chapterId}`;
    console.log('🔍 ChapterService.getChapter() - URL:', url);
    return this.http.get<Chapter>(url);
  }

  /**
   * Create a new chapter for an audiobook
   * 
   * @param bookId - Audiobook UUID
   * @param request - Chapter data (name, description, number)
   * @returns Observable of created chapter
   */
  createChapter(bookId: string, request: CreateChapterRequest): Observable<Chapter> {
    const url = `${this.apiUrl}/${bookId}/chapters`;
    console.log('➕ ChapterService.createChapter() - URL:', url);
    console.log('   Data:', request);
    return this.http.post<Chapter>(url, request);
  }

  /**
   * Update an existing chapter
   * 
   * @param bookId - Audiobook UUID
   * @param chapterId - Chapter UUID
   * @param request - Chapter data to update
   * @returns Observable of updated chapter
   */
  updateChapter(bookId: string, chapterId: string, request: UpdateChapterRequest): Observable<Chapter> {
    const url = `${this.apiUrl}/${bookId}/chapters/${chapterId}`;
    console.log('✏️ ChapterService.updateChapter() - URL:', url);
    console.log('   Data:', request);
    return this.http.put<Chapter>(url, request);
  }

  /**
   * Delete a chapter
   * 
   * @param bookId - Audiobook UUID
   * @param chapterId - Chapter UUID
   * @returns Observable of void (204 No Content)
   */
  deleteChapter(bookId: string, chapterId: string): Observable<void> {
    const url = `${this.apiUrl}/${bookId}/chapters/${chapterId}`;
    console.log('🗑️ ChapterService.deleteChapter() - URL:', url);
    return this.http.delete<void>(url);
  }
}
