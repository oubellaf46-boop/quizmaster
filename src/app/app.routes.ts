import { Routes } from '@angular/router';
import { authGuard, professeurGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/accueil/accueil').then(module => module.Accueil) },
  { path: 'login', loadComponent: () => import('./features/login/login').then(module => module.Login) },
  { path: 'catalogue', loadComponent: () => import('./features/catalogue/catalogue').then(module => module.Catalogue) },
  {
    path: 'creer',
    canActivate: [professeurGuard],
    loadComponent: () => import('./features/creer-quiz/creer-quiz').then(module => module.CreerQuiz),
  },
  {
    path: 'etudiants',
    canActivate: [professeurGuard],
    loadComponent: () => import('./features/etudiants/etudiants').then(module => module.Etudiants),
  },
  {
    path: 'quiz/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./features/passage-quiz/passage-quiz').then(module => module.PassageQuiz),
  },
  {
    path: 'resultats',
    canActivate: [authGuard],
    loadComponent: () => import('./features/resultats/resultats').then(module => module.Resultats),
  },
  {
    path: 'historique',
    canActivate: [authGuard],
    loadComponent: () => import('./features/historique/historique').then(module => module.Historique),
  },
  { path: '**', redirectTo: '' },
];
