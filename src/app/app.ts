import { Component, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { I18nService, Langue } from './core/services/i18n.service';
import { UiStateService } from './core/services/ui-state.service';

@Component({
  selector: 'app-root',
  imports: [NgOptimizedImage, RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.scss',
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
