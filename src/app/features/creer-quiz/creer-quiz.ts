import { Component, inject } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { QuizService } from '../../core/services/quiz.service';
import { I18nService } from '../../core/services/i18n.service';
import { Difficulte, Quiz, TypeQuiz } from '../../shared/models/quiz.model';

@Component({
  selector: 'app-creer-quiz',
  imports: [ReactiveFormsModule],
  template: `
    <section class="form-card">
      <h1>{{ i18n.t('creerQuiz') }}</h1>
      <form [formGroup]="quizForm" (ngSubmit)="sauvegarder()">
        <label for="titre">{{ i18n.t('titre') }}</label>
        <input id="titre" formControlName="titre" required>
        <label for="categorie">{{ i18n.t('categorie') }}</label>
        <input id="categorie" formControlName="categorie" required>
        <div class="row">
          <div>
            <label for="difficulte">{{ i18n.t('difficulte') }}</label>
            <select id="difficulte" formControlName="difficulte">
              <option value="Facile">{{ i18n.t('facile') }}</option><option value="Moyen">{{ i18n.t('moyen') }}</option><option value="Difficile">{{ i18n.t('difficileNiveau') }}</option>
            </select>
          </div>
          <div>
            <label for="type">{{ i18n.t('type') }}</label>
            <select id="type" formControlName="type">
              <option value="quiz">{{ i18n.t('quiz') }}</option><option value="test">{{ i18n.t('test') }}</option><option value="exam">{{ i18n.t('examen') }}</option>
            </select>
          </div>
        </div>
        <fieldset>
          <legend>{{ i18n.t('question') }}</legend>
          <label for="enonce">{{ i18n.t('enonce') }}</label>
          <textarea id="enonce" formControlName="enonce" rows="3" required></textarea>
          <label for="explication">{{ i18n.t('explication') }}</label>
          <textarea id="explication" formControlName="explication" rows="2"></textarea>
          <div formArrayName="reponses">
            @for (reponse of reponses.controls; track $index; let i = $index) {
              <div class="answer" [formGroupName]="i">
                <input [id]="'answer-' + i" formControlName="texte" [attr.aria-label]="i18n.t('reponse') + ' ' + (i + 1)" required>
                <label [for]="'correct-' + i">
                  <input [id]="'correct-' + i" type="radio" name="correcte" [checked]="reponse.controls.correcte.value" (change)="definirCorrecte(i)">
                  {{ i18n.t('reponseCorrecte') }}
                </label>
              </div>
            }
          </div>
        </fieldset>
        <button type="submit" [disabled]="quizForm.invalid">{{ i18n.t('enregistrer') }}</button>
      </form>
    </section>
  `,
  styles: [`
    .form-card { max-width: 42rem; margin: auto; padding: clamp(1rem, 4vw, 2rem); border: 1px solid #dfe3f2; border-radius: .7rem; }
    h1 { color: #27367f; }
    form { display: grid; gap: .65rem; }
    input:not([type="radio"]), select, textarea { box-sizing: border-box; width: 100%; min-height: 2.6rem; padding: .55rem; border: 1px solid #aeb8d9; border-radius: .35rem; font: inherit; }
    textarea { resize: vertical; }
    fieldset { display: grid; gap: .65rem; margin: .5rem 0; padding: 1rem; border: 1px solid #c9cfe5; border-radius: .5rem; }
    .row { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; }
    .answer { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem; }
    .answer > input { flex: 1 1 12rem; }
    .answer label { display: inline-flex; gap: .35rem; align-items: center; }
    button { min-height: 2.75rem; border: 0; border-radius: .35rem; padding: .5rem 1rem; background: #3f51b5; color: white; font: inherit; font-weight: 700; }
    button:disabled { opacity: .55; }
    @media (max-width: 420px) { .row { grid-template-columns: 1fr; } }
  `],
})
export class CreerQuiz {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly quizService = inject(QuizService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly i18n = inject(I18nService);

  readonly quizForm = this.fb.group({
    titre: ['', Validators.required],
    categorie: ['', Validators.required],
    difficulte: this.fb.control<Difficulte>('Facile'),
    type: this.fb.control<TypeQuiz>('quiz'),
    enonce: ['', Validators.required],
    explication: [''],
    reponses: this.fb.array([
      this.creerReponse(true),
      this.creerReponse(false),
      this.creerReponse(false),
      this.creerReponse(false),
    ]),
  });

  get reponses(): FormArray<ReturnType<CreerQuiz['creerReponse']>> {
    return this.quizForm.controls.reponses;
  }

  definirCorrecte(index: number): void {
    this.reponses.controls.forEach((reponse, reponseIndex) => {
      reponse.controls.correcte.setValue(reponseIndex === index);
    });
  }

  sauvegarder(): void {
    if (this.quizForm.invalid) return;
    const valeurs = this.quizForm.getRawValue();
    const quiz: Quiz = {
      id: this.nouvelId(),
      titre: valeurs.titre.trim(),
      categorie: valeurs.categorie.trim(),
      difficulte: valeurs.difficulte,
      type: valeurs.type,
      creePar: this.auth.utilisateur()?.email,
      questions: [{
        id: this.nouvelId(),
        enonce: valeurs.enonce.trim(),
        explication: valeurs.explication.trim() || undefined,
        reponses: valeurs.reponses,
      }],
    };
    this.quizService.ajouterQuiz(quiz);
    void this.router.navigate(['/catalogue']);
  }

  private creerReponse(correcte: boolean) {
    return this.fb.group({
      texte: ['', Validators.required],
      correcte: this.fb.control(correcte),
    });
  }

  private nouvelId(): string {
    return crypto.randomUUID();
  }
}
