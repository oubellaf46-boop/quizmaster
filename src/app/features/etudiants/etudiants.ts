import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { I18nService } from '../../core/services/i18n.service';
import { StudentRegistryService } from '../../core/services/student-registry.service';

@Component({
  selector: 'app-etudiants',
  imports: [ReactiveFormsModule],
  template: `
    <section class="roster">
      <header class="roster-heading">
        <div>
          <p class="eyebrow">{{ i18n.t('espaceProfesseur') }}</p>
          <h1>{{ i18n.t('gestionEtudiants') }}</h1>
          <p class="intro">{{ i18n.t('gestionEtudiantsIntro') }}</p>
        </div>
        <div class="count"><strong>{{ registre.etudiants().length }}</strong><span>{{ i18n.t('etudiantsAutorises') }}</span></div>
      </header>

      <form class="student-form" [formGroup]="formulaire" (ngSubmit)="ajouterEtudiant()">
        <h2>{{ i18n.t('ajouterEtudiant') }}</h2>
        <div class="fields">
          <div>
            <label for="student-name">{{ i18n.t('nomEtudiant') }}</label>
            <input id="student-name" formControlName="nom" autocomplete="name" required>
          </div>
          <div>
            <label for="student-email">{{ i18n.t('email') }}</label>
            <input id="student-email" type="email" formControlName="email" autocomplete="email" required>
          </div>
          <div>
            <label for="student-apogee">{{ i18n.t('apogee') }}</label>
            <input id="student-apogee" formControlName="apogee" inputmode="numeric" maxlength="7" required>
          </div>
        </div>
        @if (message()) {
          <p class="feedback" [class.error]="erreur()" role="status">{{ i18n.t(message()!) }}</p>
        }
        <button class="primary-button" type="submit" [disabled]="formulaire.invalid">
          {{ i18n.t('ajouterEtudiant') }}
        </button>
      </form>

      <section class="student-list" aria-labelledby="student-list-title">
        <h2 id="student-list-title">{{ i18n.t('listeEtudiants') }}</h2>
        @for (etudiant of registre.etudiants(); track etudiant.id) {
          <article class="student-row">
            <div class="avatar" aria-hidden="true">{{ initiales(etudiant.nom) }}</div>
            <div class="student-info">
              <h3>{{ etudiant.nom }}</h3>
              <p>{{ etudiant.email }}</p>
              <span>{{ i18n.t('apogee') }} : {{ etudiant.apogee }}</span>
            </div>
            <button type="button" class="remove-button" [attr.aria-label]="i18n.t('retirerEtudiant') + ' ' + etudiant.nom" (click)="retirerEtudiant(etudiant.id)">
              {{ i18n.t('retirerEtudiant') }}
            </button>
          </article>
        } @empty {
          <p class="empty">{{ i18n.t('aucunEtudiant') }}</p>
        }
      </section>
    </section>
  `,
  styles: [`
    .roster { display: grid; gap: 1.5rem; }
    .roster-heading { display: flex; align-items: center; justify-content: space-between; gap: 1.25rem; }
    .eyebrow { margin: 0 0 .4rem; color: var(--color-blue); font-size: .82rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
    h1 { margin: 0; color: var(--color-ink); font-size: clamp(1.7rem, 5vw, 2.4rem); }
    .intro { max-width: 42rem; color: var(--color-muted); line-height: 1.6; }
    .count { display: grid; min-width: 8rem; padding: 1rem; border: 1px solid var(--color-line); border-radius: .75rem; background: var(--color-surface); text-align: center; }
    .count strong { color: var(--color-blue); font-size: 1.8rem; }
    .count span { color: var(--color-muted); font-size: .8rem; }
    .student-form, .student-list { padding: clamp(1rem, 4vw, 1.5rem); border: 1px solid var(--color-line); border-radius: .85rem; background: var(--color-surface); box-shadow: var(--shadow-card); }
    h2 { margin: 0 0 1rem; color: var(--color-ink); font-size: 1.2rem; }
    .fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: .85rem; }
    .fields > div { display: grid; gap: .4rem; }
    label { color: var(--color-ink); font-size: .9rem; font-weight: 700; }
    input { box-sizing: border-box; width: 100%; min-height: 2.8rem; padding: .6rem .75rem; border: 1px solid var(--color-line-strong); border-radius: .45rem; background: white; color: var(--color-ink); font: inherit; }
    input:focus-visible { outline: 3px solid var(--color-blue-soft); border-color: var(--color-blue); }
    .primary-button, .remove-button { min-height: 2.65rem; border: 0; border-radius: .45rem; font: inherit; font-weight: 750; cursor: pointer; transition: background-color .18s ease, transform .18s ease; }
    .primary-button { margin-top: 1rem; padding: .65rem 1rem; background: var(--color-blue); color: white; }
    .primary-button:hover:not(:disabled) { background: var(--color-blue-dark); transform: translateY(-1px); }
    .primary-button:disabled { opacity: .55; cursor: not-allowed; }
    .feedback { margin: .75rem 0 0; color: var(--color-success); font-weight: 650; }
    .feedback.error { color: var(--color-danger); }
    .student-list { display: grid; gap: .75rem; }
    .student-list h2 { margin-bottom: .25rem; }
    .student-row { display: flex; align-items: center; gap: .9rem; padding: .9rem; border: 1px solid var(--color-line); border-radius: .7rem; animation: enter-up .35s ease both; }
    .avatar { display: grid; width: 2.75rem; aspect-ratio: 1; flex: 0 0 auto; place-items: center; border-radius: 50%; background: var(--color-blue-soft); color: var(--color-blue-dark); font-weight: 850; }
    .student-info { min-width: 0; flex: 1; }
    .student-info h3, .student-info p { margin: 0 0 .2rem; overflow-wrap: anywhere; }
    .student-info span, .student-info p { color: var(--color-muted); font-size: .88rem; }
    .remove-button { padding: .5rem .75rem; border: 1px solid #f1c2c2; background: #fff6f6; color: var(--color-danger); }
    .remove-button:hover { background: #fee9e9; }
    .empty { color: var(--color-muted); }
    @media (max-width: 520px) { .roster-heading { align-items: flex-start; flex-direction: column; } .count { display: flex; align-items: baseline; gap: .6rem; } .student-row { align-items: flex-start; flex-wrap: wrap; } .remove-button { margin-inline-start: auto; } }
    @media (prefers-reduced-motion: reduce) { .student-row { animation: none; } .primary-button, .remove-button { transition: none; } }
  `],
})
export class Etudiants {
  private readonly fb = inject(FormBuilder).nonNullable;
  readonly registre = inject(StudentRegistryService);
  readonly i18n = inject(I18nService);
  readonly message = signal('');
  readonly erreur = signal(false);

  readonly formulaire = this.fb.group({
    nom: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    apogee: ['', [Validators.required, Validators.pattern(/^\d{7}$/)]],
  });

  ajouterEtudiant(): void {
    if (this.formulaire.invalid) return;
    this.message.set('');
    this.erreur.set(false);
    const ajoute = this.registre.ajouter(this.formulaire.getRawValue());
    if (!ajoute) {
      this.message.set('etudiantDejaInscrit');
      this.erreur.set(true);
      return;
    }
    this.formulaire.reset();
    this.message.set('etudiantAjoute');
  }

  retirerEtudiant(id: string): void {
    this.registre.supprimer(id);
  }

  initiales(nom: string): string {
    return nom.split(/\s+/).slice(0, 2).map(partie => partie[0] ?? '').join('').toUpperCase();
  }
}
