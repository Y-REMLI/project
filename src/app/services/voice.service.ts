import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

/**
 * Voice interface matching backend response
 */
export interface Voice {
  id: string;
  name: string;
  provider: 'edgeTTS' | 'gTTS';
  locale: string;
  language: string;
  gender: string;
  voice_type: string;
}

@Injectable({
  providedIn: 'root'
})
export class VoiceService {
  private baseUrl = 'http://localhost:8000/voices';

  constructor(private http: HttpClient) {}

  /**
   * Get all available voices from all TTS providers
   */
  getAllVoices(): Observable<Voice[]> {
    console.log('🔊 VoiceService.getAllVoices() - Fetching all voices from backend');
    return this.http.get<Voice[]>(this.baseUrl).pipe(
      tap(voices => console.log(`✅ Loaded ${voices.length} voices from backend`))
    );
  }

  /**
   * Get gTTS voices only
   */
  getGttsVoices(): Observable<any> {
    const gttsVoices = this.http.get<any>(`${this.baseUrl}/gtts`);
    console.log('Gtts voices fetched:', gttsVoices);
    return gttsVoices;
  }

  /**
   * Get Edge TTS voices only
   */
  getEdgeVoices(): Observable<string[]> {
    const edgeList = this.http.get<string[]>(`${this.baseUrl}/edge`);
    console.log('Edge voices fetched:', edgeList);
    return edgeList;
  }

  /**
   * Extract unique languages from voices list
   */
  getUniqueLanguages(voices: Voice[]): string[] {
    const languages = new Set<string>();
    voices.forEach(voice => {
      if (voice.language) {
        languages.add(voice.language);
      }
    });
    return Array.from(languages).sort();
  }

  /**
   * Map locale codes to full language names
   * e.g., "en-US" -> "English (United States)", "fr-FR" -> "French (France)"
   */
  getLanguageName(locale: string): string {
    const languageNames: { [key: string]: string } = {
      // English variants
      'en': 'English',
      'en-US': 'English (United States)',
      'en-GB': 'English (United Kingdom)',
      'en-CA': 'English (Canada)',
      'en-AU': 'English (Australia)',
      'en-IN': 'English (India)',
      'en-IE': 'English (Ireland)',
      'en-NZ': 'English (New Zealand)',
      'en-ZA': 'English (South Africa)',
      
      // French variants
      'fr': 'French',
      'fr-FR': 'French (France)',
      'fr-CA': 'French (Canada)',
      'fr-BE': 'French (Belgium)',
      'fr-CH': 'French (Switzerland)',
      
      // Spanish variants
      'es': 'Spanish',
      'es-ES': 'Spanish (Spain)',
      'es-MX': 'Spanish (Mexico)',
      'es-AR': 'Spanish (Argentina)',
      'es-CO': 'Spanish (Colombia)',
      'es-US': 'Spanish (United States)',
      
      // German variants
      'de': 'German',
      'de-DE': 'German (Germany)',
      'de-AT': 'German (Austria)',
      'de-CH': 'German (Switzerland)',
      
      // Italian
      'it': 'Italian',
      'it-IT': 'Italian (Italy)',
      
      // Portuguese variants
      'pt': 'Portuguese',
      'pt-PT': 'Portuguese (Portugal)',
      'pt-BR': 'Portuguese (Brazil)',
      
      // Japanese
      'ja': 'Japanese',
      'ja-JP': 'Japanese (Japan)',
      
      // Korean
      'ko': 'Korean',
      'ko-KR': 'Korean (Korea)',
      
      // Chinese variants
      'zh': 'Chinese',
      'zh-CN': 'Chinese (Simplified)',
      'zh-TW': 'Chinese (Traditional)',
      'zh-HK': 'Chinese (Hong Kong)',
      
      // Russian
      'ru': 'Russian',
      'ru-RU': 'Russian (Russia)',
      
      // Arabic
      'ar': 'Arabic',
      'ar-SA': 'Arabic (Saudi Arabia)',
      'ar-EG': 'Arabic (Egypt)',
      
      // Dutch
      'nl': 'Dutch',
      'nl-NL': 'Dutch (Netherlands)',
      'nl-BE': 'Dutch (Belgium)',
      
      // Polish
      'pl': 'Polish',
      'pl-PL': 'Polish (Poland)',
      
      // Turkish
      'tr': 'Turkish',
      'tr-TR': 'Turkish (Turkey)',
      
      // Hindi
      'hi': 'Hindi',
      'hi-IN': 'Hindi (India)',
      
      // Swedish
      'sv': 'Swedish',
      'sv-SE': 'Swedish (Sweden)',
      
      // Norwegian
      'nb': 'Norwegian',
      'nb-NO': 'Norwegian (Norway)',
      
      // Danish
      'da': 'Danish',
      'da-DK': 'Danish (Denmark)',
      
      // Finnish
      'fi': 'Finnish',
      'fi-FI': 'Finnish (Finland)',
      
      // Greek
      'el': 'Greek',
      'el-GR': 'Greek (Greece)',
      
      // Hebrew
      'he': 'Hebrew',
      'he-IL': 'Hebrew (Israel)',
      
      // Thai
      'th': 'Thai',
      'th-TH': 'Thai (Thailand)',
      
      // Vietnamese
      'vi': 'Vietnamese',
      'vi-VN': 'Vietnamese (Vietnam)',
      
      // Czech
      'cs': 'Czech',
      'cs-CZ': 'Czech (Czech Republic)',
      
      // Hungarian
      'hu': 'Hungarian',
      'hu-HU': 'Hungarian (Hungary)',
      
      // Romanian
      'ro': 'Romanian',
      'ro-RO': 'Romanian (Romania)',
      
      // Ukrainian
      'uk': 'Ukrainian',
      'uk-UA': 'Ukrainian (Ukraine)'
    };

    return languageNames[locale] || locale.toUpperCase();
  }

  /**
   * Get language name from voice object
   */
  getVoiceLanguageName(voice: Voice): string {
    return this.getLanguageName(voice.locale || voice.language);
  }
}
