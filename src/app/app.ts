import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { I18nService, Langue } from './core/services/i18n.service';
import { UiStateService } from './core/services/ui-state.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  template: `
    @if (!uiState.modeExamenActif()) {
      <nav class="navbar" aria-label="Navigation principale">
        <a class="brand" routerLink="/">QuizMaster</a>
        <div class="links">
          <a routerLink="/catalogue">{{ i18n.t('catalogue') }}</a>
          @if (auth.estProfesseur()) {
            <a routerLink="/creer">{{ i18n.t('creerQuiz') }}</a>
          }
          @if (auth.connecte()) {
            <a routerLink="/historique">{{ i18n.t('historique') }}</a>
          }
        </div>
        <div class="account">
          <label class="sr-only" for="langue">{{ i18n.t('langue') }}</label>
          <select id="langue" [value]="i18n.langue()" (change)="changerLangue($event)">
            <option value="fr">FR</option>
            <option value="en">EN</option>
            <option value="ar">AR</option>
          </select>
          @if (auth.utilisateur(); as utilisateur) {
            <span class="user">{{ utilisateur.pseudo }}</span>
            <button type="button" class="logout" (click)="deconnexion()">{{ i18n.t('deconnexion') }}</button>
          } @else {
            <a routerLink="/login">{{ i18n.t('connexion') }}</a>
          }
        </div>
      </nav>
    }
    <main class="container">
      <router-outlet />
    </main>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; }
    .navbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75rem 1rem; padding: 1rem clamp(1rem, 4vw, 2rem); background: #3f51b5; color: white; }
    .brand { color: white; font-size: 1.25rem; font-weight: 700; text-decoration: none; }
    .links, .account { display: flex; align-items: center; flex-wrap: wrap; gap: .75rem; }
    .navbar a, .logout { color: white; text-decoration: none; font-weight: 600; }
    .logout { border: 0; background: transparent; cursor: pointer; font: inherit; }
    .navbar select { min-height: 2.25rem; border-radius: .35rem; padding: .25rem; }
    .container { width: min(100% - 2rem, 900px); margin: 0 auto; padding: clamp(1rem, 4vw, 2rem) 0; }
    .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
    @media (max-width: 480px) { .navbar { justify-content: center; } .links, .account { justify-content: center; } }
  `],
})
export class App {
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  readonly uiState = inject(UiStateService);
  private readonly router = inject(Router);

  deconnexion(): void {
    this.auth.deconnexion();
    void this.router.navigate(['/login']);
  }

  changerLangue(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (value === 'fr' || value === 'en' || value === 'ar') {
      this.i18n.setLangue(value satisfies Langue);
    }
  }
}
