import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/services/i18n.service';
import { inject } from '@angular/core';

@Component({
  selector: 'app-accueil',
  imports: [RouterLink],
  template: `
    <div class="welcome">
      <h1>{{ i18n.t('bonjour') }} QuizMaster !</h1>
      <p>{{ i18n.t('accueilIntro') }}</p>
      <a routerLink="/catalogue">{{ i18n.t('voirCatalogue') }}</a>
    </div>
  `,
  styles: [`
    .welcome { margin: clamp(2rem, 12vh, 7rem) auto; text-align: center; }
    h1 { color: #27367f; font-size: clamp(1.7rem, 7vw, 3rem); }
    p { margin: 1rem 0 1.5rem; }
    a { display: inline-block; padding: .8rem 1.2rem; border-radius: .4rem; background: #3f51b5; color: white; text-decoration: none; font-weight: 700; }
  `],
})
export class Accueil {
  readonly i18n = inject(I18nService);
}
