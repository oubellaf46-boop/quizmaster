import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuizService } from '../../core/services/quiz.service';
import { I18nService } from '../../core/services/i18n.service';

@Component({
  selector: 'app-catalogue',
  imports: [RouterLink],
  template: `
    <section>
      <h1>{{ i18n.t('catalogue') }}</h1>
      <div class="quiz-grid">
        @for (quiz of quizService.quizzes(); track quiz.id) {
          <article class="quiz-card">
            <p class="category">{{ quiz.categorie }} · {{ i18n.t(quiz.type === 'exam' ? 'examen' : quiz.type) }}</p>
            <h2>{{ quiz.titre }}</h2>
            <p>{{ i18n.t(quiz.difficulte === 'Facile' ? 'facile' : (quiz.difficulte === 'Moyen' ? 'moyen' : 'difficileNiveau')) }} · {{ quiz.questions.length }} {{ i18n.t('questions') }}</p>
            <a [routerLink]="['/quiz', quiz.id]">{{ i18n.t('commencer') }}</a>
          </article>
        } @empty {
          <p>{{ i18n.t('aucunQuiz') }}</p>
        }
      </div>
    </section>
  `,
  styles: [`
    h1 { color: #27367f; }
    .quiz-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: 1rem; }
    .quiz-card { padding: 1.25rem; border: 1px solid #dfe3f2; border-radius: .65rem; box-shadow: 0 5px 16px #17255410; }
    .quiz-card h2 { margin: .4rem 0; }
    .category { color: #4656a7; font-weight: 700; }
    .quiz-card a { display: inline-block; margin-top: .75rem; padding: .6rem .9rem; border-radius: .35rem; background: #3f51b5; color: white; text-decoration: none; font-weight: 700; }
  `],
})
export class Catalogue {
  readonly quizService = inject(QuizService);
  readonly i18n = inject(I18nService);
}
