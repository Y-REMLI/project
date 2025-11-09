import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

/**
 * Audiobook model matching backend AudiobookResponse
 */
export interface Audiobook {
  id: string;
  name: string;
  user_id: string;
  description?: string;
  created_at: string;
  updated_at?: string;
}

/**
 * Create audiobook request model
 */
export interface CreateAudiobookRequest {
  name: string;
  description?: string;
}

/**
 * Update audiobook request model
 */
export interface UpdateAudiobookRequest {
  name?: string;
  description?: string;
}

/**
 * AudiobookService
 * 
 * Handles all audiobook CRUD operations
 * Automatically includes JWT token via authInterceptor
 */
@Injectable({
  providedIn: 'root'
})
export class AudiobookService {
  private apiUrl = `${environment.apiUrl}/api/audiobooks`;

  constructor(private http: HttpClient) { }

  /**
   * Get all audiobooks for the logged-in user
   */
  getAudiobooks(): Observable<Audiobook[]> {
    console.log('🔍 AudiobookService.getAudiobooks() - URL:', this.apiUrl);
    return this.http.get<Audiobook[]>(this.apiUrl);
  }

  /**
   * Get a specific audiobook by ID
   */
  getAudiobook(id: string): Observable<Audiobook> {
    return this.http.get<Audiobook>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create a new audiobook
   */
  createAudiobook(request: CreateAudiobookRequest): Observable<Audiobook> {
    return this.http.post<Audiobook>(this.apiUrl, request);
  }

  /**
   * Update an existing audiobook
   */
  updateAudiobook(id: string, request: UpdateAudiobookRequest): Observable<Audiobook> {
    return this.http.put<Audiobook>(`${this.apiUrl}/${id}`, request);
  }

  /**
   * Delete an audiobook
   */
  deleteAudiobook(id: string): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    console.log('🔍 AudiobookService.deleteAudiobook() - URL:', url);
    console.log('   Audiobook ID:', id);
    return this.http.delete<void>(url);
  }
}
