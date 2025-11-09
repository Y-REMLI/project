import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // Needed for ngModel
import { VoiceService } from '../../services/voice.service';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-voice-selector',
  standalone: true,
  templateUrl: './voice-selector.component.html',
  styleUrls: ['./voice-selector.component.css'],
  imports: [CommonModule, FormsModule],
})
export class VoiceSelectorComponent implements OnInit {
  allVoices: string[] = []; // Changed to 'string[]' to accommodate the structure of all voices
  gttsVoices: any[] = [];
  edgeVoices: any[] = []; // Changed to 'any[]' to accommodate the structure of edge voices

  selectedGttsVoice: string = '';
  selectedEdgeVoice: string = ''; // Initialized to an empty string

  constructor(private voiceService: VoiceService) {}

  ngOnInit(): void {
    this.voiceService.getGttsVoices().subscribe(data => this.gttsVoices = data);
    console.log('Gtts voices fetched:', this.gttsVoices); // Log the fetched gtts voices
    console.log('Fetching edge voices...'); // Log before fetching edge voices 
    this.voiceService.getEdgeVoices().subscribe(data => this.edgeVoices = data);
    console.log('Edge voices fetched:', this.edgeVoices); // Log the fetched edge voices

    this.allVoices = this.gttsVoices.concat(this.edgeVoices); // Combine both arrays into allVoices
    
  }
}
