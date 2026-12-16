import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/services/i18n.service';
import { Resultat } from '../../shared/models/quiz.model';
import { calculerNoteSur20 } from '../../shared/utils/resultat.utils';

@Component({
  selector: 'app-resultats',
  imports: [RouterLink],
  templateUrl: './resultats.html',
  styleUrl: './resultats.scss',
})
export class Resultats {
  readonly i18n = inject(I18nService);
  readonly resultat = signal<Resultat | null>(this.lireResultat());
  readonly tauxReussite = computed(() => {
    const resultat = this.resultat();
    return resultat && resultat.total > 0
      ? Math.round((resultat.score / resultat.total) * 100)
      : 0;
  });
  readonly noteSur20 = computed(() => {
    const resultat = this.resultat();
    return resultat
      ? resultat.noteSur20 ?? calculerNoteSur20(resultat.score, resultat.total)
      : 0;
  });

  private lireResultat(): Resultat | null {
    const donnees = localStorage.getItem('qm_dernier_resultat');
    return donnees ? JSON.parse(donnees) as Resultat : null;
  }
}
