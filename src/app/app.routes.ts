import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { AuthComponent } from './components/auth/auth.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { WorkspaceComponent } from './components/workspace/workspace.component';
import { CharacterListComponent } from './components/character-list/character-list.component';
import { ScriptProcessorComponent } from './components/script-processor/script-processor.component';
import { CreateAudiobookComponent } from './components/create-audiobook/create-audiobook.component';
import { authGuard } from './guards/auth.guard';

/**
 * Application Routes
 * 
 * Public routes (no authentication required):
 * - '' (home) - Landing page
 * - 'auth' - Login/Register page
 * 
 * Protected routes (authentication required via authGuard):
 * - 'dashboard' - User dashboard
 * - 'create-audiobook' - Audiobook creation
 * - 'workspace/:bookId' - Audiobook workspace (characters, script processor)
 * - 'characters' - Character management (standalone, legacy)
 * - 'script' - Script processing (standalone, legacy)
 */
export const routes: Routes = [
  // Public routes
  { path: '', component: HomeComponent },
  { path: 'auth', component: AuthComponent },
  
  // Protected routes (require authentication)
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'create-audiobook', component: CreateAudiobookComponent, canActivate: [authGuard] },
  { path: 'workspace/:bookId', component: WorkspaceComponent, canActivate: [authGuard] },
  { path: 'books/:bookId/chapters/:chapterId/script', component: ScriptProcessorComponent, canActivate: [authGuard] },
  { path: 'characters', component: CharacterListComponent, canActivate: [authGuard] },
  { path: 'script', component: ScriptProcessorComponent, canActivate: [authGuard] },
  
  // Redirect unknown routes to home
  { path: '**', redirectTo: '' }
];