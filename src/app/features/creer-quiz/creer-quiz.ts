import { Component, inject } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { QuizService } from '../../core/services/quiz.service';
import { I18nService } from '../../core/services/i18n.service';
import { Difficulte, Quiz, TypeQuiz } from '../../shared/models/quiz.model';

type ReponseGroup = FormGroup<{
  texte: FormControl<string>;
  correcte: FormControl<boolean>;
}>;

type QuestionGroup = FormGroup<{
  enonce: FormControl<string>;
  explication: FormControl<string>;
  reponses: FormArray<ReponseGroup>;
}>;

@Component({
  selector: 'app-creer-quiz',
  imports: [ReactiveFormsModule],
  template: `
    <section class="form-card">
      <header class="form-heading">
        <div>
          <p class="eyebrow">{{ i18n.t('plateformeApprentissage') }}</p>
          <h1>{{ i18n.t('creerQuiz') }}</h1>
          <p class="intro">{{ i18n.t('minimumQuestions') }}</p>
        </div>
        <span class="question-count">{{ questions.length }} / 40</span>
      </header>
      <form [formGroup]="quizForm" (ngSubmit)="sauvegarder()">
        <div class="metadata">
          <div class="field">
            <label for="titre">{{ i18n.t('titre') }}</label>
            <input id="titre" formControlName="titre" required>
          </div>
          <div class="field">
            <label for="categorie">{{ i18n.t('categorie') }}</label>
            <input id="categorie" formControlName="categorie" required>
          </div>
          <div class="field">
            <label for="difficulte">{{ i18n.t('difficulte') }}</label>
            <select id="difficulte" formControlName="difficulte">
              <option value="Facile">{{ i18n.t('facile') }}</option>
              <option value="Moyen">{{ i18n.t('moyen') }}</option>
              <option value="Difficile">{{ i18n.t('difficileNiveau') }}</option>
            </select>
          </div>
          <div class="field">
            <label for="type">{{ i18n.t('type') }}</label>
            <select id="type" formControlName="type">
              <option value="quiz">{{ i18n.t('quiz') }}</option>
              <option value="test">{{ i18n.t('test') }}</option>
              <option value="exam">{{ i18n.t('examen') }}</option>
            </select>
          </div>
        </div>

        <div formArrayName="questions" class="question-list">
          @for (question of questions.controls; track $index; let questionIndex = $index) {
            <fieldset class="question-card" [formGroupName]="questionIndex">
              <legend>
                <span>{{ i18n.t('question') }} {{ questionIndex + 1 }}</span>
                @if (questions.length > 10) {
                  <button class="remove-question" type="button" (click)="supprimerQuestion(questionIndex)">
                    {{ i18n.t('supprimerQuestion') }}
                  </button>
                }
              </legend>
              <div class="field">
                <label [for]="'enonce-' + questionIndex">{{ i18n.t('enonce') }}</label>
                <textarea [id]="'enonce-' + questionIndex" formControlName="enonce" rows="2" required></textarea>
              </div>
              <div class="field">
                <label [for]="'explication-' + questionIndex">{{ i18n.t('explication') }}</label>
                <textarea [id]="'explication-' + questionIndex" formControlName="explication" rows="2"></textarea>
              </div>
              <div formArrayName="reponses" class="answers">
                @for (reponse of question.controls.reponses.controls; track $index; let answerIndex = $index) {
                  <div class="answer" [formGroupName]="answerIndex">
                    <label class="sr-only" [for]="'reponse-' + questionIndex + '-' + answerIndex">
                      {{ i18n.t('reponse') }} {{ answerIndex + 1 }}
                    </label>
                    <input [id]="'reponse-' + questionIndex + '-' + answerIndex"
                      formControlName="texte"
                      [placeholder]="i18n.t('reponse') + ' ' + (answerIndex + 1)"
                      required>
                    <label class="correct-label" [for]="'correcte-' + questionIndex + '-' + answerIndex">
                      <input [id]="'correcte-' + questionIndex + '-' + answerIndex"
                        type="radio"
                        [name]="'correcte-' + questionIndex"
                        [checked]="reponse.controls.correcte.value"
                        (change)="definirCorrecte(questionIndex, answerIndex)">
                      {{ i18n.t('reponseCorrecte') }}
                    </label>
                  </div>
                }
              </div>
            </fieldset>
          }
        </div>

        <div class="form-actions">
          <button class="add-question" type="button" [disabled]="questions.length >= 40" (click)="ajouterQuestion()">
            {{ i18n.t('ajouterQuestion') }}
            @if (questions.length >= 40) { <span>({{ i18n.t('limiteAtteinte') }})</span> }
          </button>
          <button class="save-button" type="submit" [disabled]="quizForm.invalid || questions.length < 10 || questions.length > 40">
            {{ i18n.t('enregistrer') }}
          </button>
        </div>
      </form>
    </section>
  `,
  styles: [`
    .form-card { max-width: 52rem; margin: auto; padding: clamp(1rem, 4vw, 2rem); border: 1px solid var(--color-line); border-radius: .85rem; background: var(--color-surface); box-shadow: var(--shadow-card); animation: enter-up .4s ease both; }
    .form-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: .75rem; margin-bottom: 1.25rem; }
    .eyebrow { margin: 0 0 .4rem; color: var(--color-blue-dark); font-size: .78rem; font-weight: 850; letter-spacing: .1em; text-transform: uppercase; }
    h1 { margin: 0; color: var(--color-ink); }
    .intro { margin: .45rem 0 0; color: var(--color-muted); line-height: 1.5; }
    .question-count { flex: 0 0 auto; padding: .5rem .7rem; border-radius: 2rem; background: var(--color-blue-soft); color: var(--color-blue-dark); font-weight: 850; }
    form { display: grid; gap: 1.25rem; }
    .metadata { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .8rem; }
    .field { display: grid; gap: .4rem; }
    .field label { color: var(--color-ink-soft); font-size: .9rem; font-weight: 750; }
    input:not([type="radio"]), select, textarea { box-sizing: border-box; width: 100%; min-height: 2.6rem; padding: .55rem; border: 1px solid var(--color-line-strong); border-radius: .45rem; color: var(--color-ink); font: inherit; }
    textarea { resize: vertical; }
    input:focus-visible, select:focus-visible, textarea:focus-visible { outline: 3px solid var(--color-blue-soft); border-color: var(--color-blue); }
    .question-list { display: grid; gap: 1rem; }
    .question-card { display: grid; min-width: 0; gap: .8rem; margin: 0; padding: clamp(.8rem, 3vw, 1.25rem); border: 1px solid var(--color-line); border-radius: .7rem; background: linear-gradient(140deg, #fff, #f8fbfe); }
    legend { display: flex; width: 100%; align-items: center; justify-content: space-between; gap: .75rem; padding: 0 .2rem; color: var(--color-blue-dark); font-weight: 850; }
    .answers { display: grid; gap: .6rem; }
    .answer { display: flex; flex-wrap: wrap; align-items: center; gap: .7rem; }
    .answer > input { flex: 1 1 12rem; }
    .correct-label { display: inline-flex; align-items: center; gap: .4rem; color: var(--color-muted); font-size: .84rem; font-weight: 700; }
    .correct-label input { accent-color: var(--color-blue); }
    .form-actions { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .75rem; }
    .form-actions button, .remove-question { min-height: 2.7rem; border: 0; border-radius: .45rem; padding: .55rem .9rem; font: inherit; font-weight: 750; cursor: pointer; }
    .add-question { border: 1px solid var(--color-blue) !important; background: white; color: var(--color-blue-dark); }
    .save-button { background: var(--color-blue); color: white; }
    .form-actions button:disabled { opacity: .55; cursor: not-allowed; }
    .remove-question { min-height: 2rem; padding: .3rem .6rem; background: #eaf6ff; color: var(--color-blue-dark); font-size: .8rem; }
    .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
    @media (max-width: 520px) { .metadata { grid-template-columns: 1fr; } .form-heading { flex-direction: column; } .form-actions { display: grid; } .form-actions button { width: 100%; } }
    @media (prefers-reduced-motion: reduce) { .form-card { animation: none; } }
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
    questions: this.fb.array(Array.from({ length: 10 }, () => this.creerQuestion())),
  });

  get questions(): FormArray<QuestionGroup> {
    return this.quizForm.controls.questions;
  }

  ajouterQuestion(): void {
    if (this.questions.length < 40) {
      this.questions.push(this.creerQuestion());
    }
  }

  supprimerQuestion(index: number): void {
    if (this.questions.length > 10) {
      this.questions.removeAt(index);
    }
  }

  definirCorrecte(questionIndex: number, answerIndex: number): void {
    this.questions.at(questionIndex).controls.reponses.controls.forEach((reponse, index) => {
      reponse.controls.correcte.setValue(index === answerIndex);
    });
  }

  sauvegarder(): void {
    if (this.quizForm.invalid || this.questions.length < 10 || this.questions.length > 40) return;
    const valeurs = this.quizForm.getRawValue();
    const quiz: Quiz = {
      id: this.nouvelId(),
      titre: valeurs.titre.trim(),
      categorie: valeurs.categorie.trim(),
      difficulte: valeurs.difficulte,
      type: valeurs.type,
      creePar: this.auth.utilisateur()?.email,
      questions: valeurs.questions.map(question => ({
        id: this.nouvelId(),
        enonce: question.enonce.trim(),
        explication: question.explication.trim() || undefined,
        reponses: question.reponses,
      })),
    };
    this.quizService.ajouterQuiz(quiz);
    void this.router.navigate(['/catalogue']);
  }

  private creerQuestion(): QuestionGroup {
    return this.fb.group({
      enonce: ['', Validators.required],
      explication: [''],
      reponses: this.fb.array([
        this.creerReponse(true),
        this.creerReponse(false),
        this.creerReponse(false),
        this.creerReponse(false),
      ]),
    });
  }

  private creerReponse(correcte: boolean): ReponseGroup {
    return this.fb.group({
      texte: ['', Validators.required],
      correcte: this.fb.control(correcte),
    });
  }

  private nouvelId(): string {
    return crypto.randomUUID();
  }
}
