import { Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { QuizService } from '../../core/services/quiz.service';
import { I18nService } from '../../core/services/i18n.service';
import { Resultat } from '../../shared/models/quiz.model';

@Component({
  selector: 'app-historique',
  imports: [DatePipe, DecimalPipe],
  templateUrl: './historique.html',
  styleUrl: './historique.scss',
})
export class Historique {
  private readonly quizService = inject(QuizService);
  readonly i18n = inject(I18nService);
  readonly resultats = signal<Resultat[]>(this.quizService.getHistorique());
  readonly moyenneGenerale = signal(this.quizService.getMoyenneGenerale());

  effacer(): void {
    this.quizService.effacerHistorique();
    this.resultats.set([]);
    this.moyenneGenerale.set(0);
  }
}
