import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { AuthComponent } from './components/auth/auth.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { CharacterListComponent } from './components/character-list/character-list.component';
import { ScriptProcessorComponent } from './components/script-processor/script-processor.component';
import { CreateAudiobookComponent } from './components/create-audiobook/create-audiobook.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'auth', component: AuthComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'create-audiobook', component: CreateAudiobookComponent },
  { path: 'characters', component: CharacterListComponent },
  { path: 'script', component: ScriptProcessorComponent },
  { path: '**', redirectTo: '' }
];