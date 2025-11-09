import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

/**
 * Character model matching backend CharacterResponse
 */
export interface Character {
  id: string;
  name: string;
  voice: string;
  pitch: number;
  volume: number;
  rate?: number;
  book_id: string;
  user_id: string;
  created_at: string;
  updated_at?: string;
}

/**
 * Create character request model
 */
export interface CreateCharacterRequest {
  name: string;
  voice: string;
  pitch?: number;
  volume?: number;
  rate?: number;
}

/**
 * Update character request model
 */
export interface UpdateCharacterRequest {
  name?: string;
  voice?: string;
  pitch?: number;
  volume?: number;
  rate?: number;
}

/**
 * CharacterService
 * 
 * Handles all character CRUD operations for audiobooks.
 * All requests automatically include JWT token via authInterceptor.
 */
@Injectable({
  providedIn: 'root'
})
export class CharacterService {
  private apiUrl = `${environment.apiUrl}/api/books`;

  constructor(private http: HttpClient) { }

  /**
   * Get all characters for a specific audiobook
   * 
   * @param bookId - Audiobook UUID
   * @returns Observable of character array
   */
  getCharacters(bookId: string): Observable<Character[]> {
    const url = `${this.apiUrl}/${bookId}/characters`;
    console.log('🔍 CharacterService.getCharacters() - URL:', url);
    return this.http.get<Character[]>(url);
  }

  /**
   * Get a single character by ID
   * 
   * @param bookId - Audiobook UUID
   * @param characterId - Character UUID
   * @returns Observable of single character
   */
  getCharacter(bookId: string, characterId: string): Observable<Character> {
    const url = `${this.apiUrl}/${bookId}/characters/${characterId}`;
    console.log('🔍 CharacterService.getCharacter() - URL:', url);
    return this.http.get<Character>(url);
  }

  /**
   * Create a new character for an audiobook
   * 
   * @param bookId - Audiobook UUID
   * @param request - Character data (name, voice, pitch, volume, rate)
   * @returns Observable of created character
   */
  createCharacter(bookId: string, request: CreateCharacterRequest): Observable<Character> {
    const url = `${this.apiUrl}/${bookId}/characters`;
    console.log('➕ CharacterService.createCharacter() - URL:', url);
    console.log('   Data:', request);
    return this.http.post<Character>(url, request);
  }

  /**
   * Update an existing character
   * 
   * @param bookId - Audiobook UUID
   * @param characterId - Character UUID
   * @param request - Updated character data
   * @returns Observable of updated character
   */
  updateCharacter(bookId: string, characterId: string, request: UpdateCharacterRequest): Observable<Character> {
    const url = `${this.apiUrl}/${bookId}/characters/${characterId}`;
    console.log('✏️ CharacterService.updateCharacter() - URL:', url);
    console.log('   Data:', request);
    return this.http.put<Character>(url, request);
  }

  /**
   * Delete a character
   * 
   * @param bookId - Audiobook UUID
   * @param characterId - Character UUID
   * @returns Observable<void>
   */
  deleteCharacter(bookId: string, characterId: string): Observable<void> {
    const url = `${this.apiUrl}/${bookId}/characters/${characterId}`;
    console.log('🗑️ CharacterService.deleteCharacter() - URL:', url);
    return this.http.delete<void>(url);
  }
}