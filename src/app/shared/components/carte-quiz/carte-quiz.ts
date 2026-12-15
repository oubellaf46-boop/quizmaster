import { Component, Input } from '@angular/core';
import { Quiz } from '../../models/quiz.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-carte-quiz',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="card">
      <h3>{{ quiz.titre }}</h3>
      <p>Catégorie : {{ quiz.categorie }}</p>
      <p>Difficulté : {{ quiz.difficulte }}</p>
      <p>Questions : {{ quiz.questions.length }}</p>
      <a [routerLink]="['/quiz', quiz.id]" class="btn">Jouer</a>
    </div>
  `,
  styles: [`.card { border: 1px solid #ccc; padding: 1rem; margin: 1rem 0; border-radius: 8px; }`]
})
export class CarteQuiz {
  @Input() quiz!: Quiz;
}