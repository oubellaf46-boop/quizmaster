import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { StudentRegistryService } from '../../core/services/student-registry.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="login-layout">
      <aside class="login-aside">
        <div class="aside-mark" aria-hidden="true">Q</div>
        <p class="eyebrow">{{ i18n.t('plateformeApprentissage') }}</p>
        <h1>{{ i18n.t('connectezVous') }}</h1>
        <p>{{ i18n.t('connexionIntro') }}</p>
        <div class="aside-illustration" aria-hidden="true">
          <span class="book-shape"></span><span class="check-shape">✓</span>
        </div>
      </aside>

      <section class="login-card">
        <h2>{{ i18n.t('connexion') }}</h2>
        <p class="form-intro">{{ i18n.t('choisirRole') }}</p>
        <div class="tabs" role="group" [attr.aria-label]="i18n.t('typeUtilisateur')">
          <button type="button" [class.active]="mode() === 'etudiant'" (click)="changerMode('etudiant')">
            {{ i18n.t('etudiant') }}
          </button>
          <button type="button" [class.active]="mode() === 'professeur'" (click)="changerMode('professeur')">
            {{ i18n.t('professeur') }}
          </button>
        </div>

        @if (mode() === 'etudiant') {
          <form [formGroup]="etudiantForm" (ngSubmit)="connexionEtudiant()">
            <label for="student-email">{{ i18n.t('email') }}</label>
            <input id="student-email" type="email" formControlName="email" autocomplete="email" required>
            <label for="apogee">{{ i18n.t('apogee') }}</label>
            <input id="apogee" type="text" formControlName="apogee" inputmode="numeric" autocomplete="off" maxlength="7" required>
            <p class="hint">{{ i18n.t('verificationEtudiant') }}</p>
            @if (erreur()) { <p class="error" role="alert">{{ i18n.t(erreur()!) }}</p> }
            <button class="submit-button" type="submit" [disabled]="etudiantForm.invalid">{{ i18n.t('seConnecter') }}</button>
          </form>
        } @else {
          <form [formGroup]="professeurForm" (ngSubmit)="connexionProfesseur()">
            <label for="teacher-email">{{ i18n.t('email') }}</label>
            <input id="teacher-email" type="email" formControlName="email" autocomplete="username" required>
            <label for="password">{{ i18n.t('motDePasse') }}</label>
            <input id="password" type="password" formControlName="motDePasse" autocomplete="current-password" required>
            @if (erreur()) { <p class="error" role="alert">{{ i18n.t(erreur()!) }}</p> }
            <button class="submit-button" type="submit" [disabled]="professeurForm.invalid">{{ i18n.t('seConnecter') }}</button>
          </form>
        }
        @if (mode() === 'etudiant' && registre.etudiants().length === 0) {
          <p class="empty-hint">{{ i18n.t('aucunEtudiantPourLogin') }}</p>
        }
        <a class="back-link" routerLink="/catalogue">{{ i18n.t('retourCatalogue') }}</a>
      </section>
    </section>
  `,
  styles: [`
    .login-layout { display: grid; min-height: min(680px, calc(100vh - 9rem)); grid-template-columns: minmax(0, .9fr) minmax(20rem, 1.1fr); overflow: hidden; border: 1px solid var(--color-line); border-radius: 1.25rem; background: var(--color-surface); box-shadow: 0 22px 65px #0c234014; animation: enter-up .45s ease both; }
    .login-aside { position: relative; display: flex; flex-direction: column; justify-content: center; padding: clamp(1.5rem, 5vw, 3.5rem); overflow: hidden; background: linear-gradient(150deg, #071629, #0d3760 75%, #087dcc); color: white; }
    .aside-mark { display: grid; width: 3rem; aspect-ratio: 1; place-items: center; border: 1px solid #ffffff47; border-radius: .9rem; background: #ffffff17; color: white; font-size: 1.4rem; font-weight: 900; }
    .eyebrow { margin: 1.75rem 0 .4rem; color: #87dcff; font-size: .78rem; font-weight: 850; letter-spacing: .13em; text-transform: uppercase; }
    .login-aside h1 { margin: .25rem 0 .7rem; font-size: clamp(1.75rem, 4vw, 2.8rem); line-height: 1.1; }
    .login-aside > p:last-of-type { max-width: 22rem; color: #e2effa; line-height: 1.7; }
    .aside-illustration { position: relative; z-index: 1; display: flex; width: 8rem; height: 6rem; align-items: center; justify-content: center; margin-top: 2rem; }
    .book-shape { position: relative; display: block; width: 5rem; height: 3.7rem; border: 3px solid #dff4ff; border-radius: .4rem .8rem .8rem .4rem; transform: perspective(90px) rotateY(-12deg); }
    .book-shape::before { position: absolute; top: -.1rem; left: 50%; height: 100%; border-left: 2px solid #dff4ff; content: ""; }
    .check-shape { position: absolute; top: 0; right: 0; display: grid; width: 2.25rem; aspect-ratio: 1; place-items: center; border: 3px solid #0d3760; border-radius: 50%; background: #62d2ff; color: #092541; font-size: 1.25rem; font-weight: 900; }
    .login-card { align-self: center; width: min(100%, 34rem); margin: auto; padding: clamp(1.4rem, 5vw, 3.5rem); }
    .login-card h2 { margin: 0; color: var(--color-ink); font-size: 1.8rem; }
    .form-intro { margin: .5rem 0 1.25rem; color: var(--color-muted); }
    .tabs { display: grid; grid-template-columns: 1fr 1fr; gap: .35rem; margin-bottom: 1.4rem; padding: .3rem; border-radius: .65rem; background: #edf4f9; }
    .tabs button { min-height: 2.65rem; border: 0; border-radius: .45rem; background: transparent; color: var(--color-muted); font: inherit; font-weight: 750; cursor: pointer; transition: background-color .18s ease, color .18s ease, box-shadow .18s ease; }
    .tabs button.active { background: white; color: var(--color-blue-dark); box-shadow: 0 2px 8px #0c234014; }
    form { display: grid; gap: .65rem; }
    form label { margin-top: .25rem; color: var(--color-ink-soft); font-size: .9rem; font-weight: 750; }
    input { min-height: 2.9rem; border: 1px solid var(--color-line-strong); border-radius: .5rem; padding: .6rem .75rem; background: white; color: var(--color-ink); font: inherit; }
    input:focus-visible { outline: 3px solid #b7e5ff; border-color: var(--color-blue); }
    .hint, .empty-hint { margin: .15rem 0; color: var(--color-muted); font-size: .84rem; line-height: 1.5; }
    .empty-hint { margin-top: 1rem; padding: .8rem; border-radius: .5rem; background: #eaf6ff; color: var(--color-blue-dark); }
    .submit-button { min-height: 2.9rem; margin-top: .55rem; border: 0; border-radius: .5rem; background: linear-gradient(100deg, #087dcc, #07599a); color: white; font: inherit; font-weight: 800; cursor: pointer; box-shadow: 0 7px 16px #087dcc2e; transition: transform .18s ease, box-shadow .18s ease; }
    .submit-button:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 10px 20px #087dcc38; }
    .submit-button:disabled { opacity: .55; cursor: not-allowed; }
    .error { margin: .25rem 0; color: var(--color-danger); font-size: .9rem; font-weight: 700; }
    .back-link { display: inline-block; margin-top: 1.3rem; color: var(--color-blue-dark); font-weight: 700; }
    @media (max-width: 740px) { .login-layout { grid-template-columns: 1fr; } .login-aside { min-height: 14rem; padding: 1.5rem; } .login-aside .eyebrow { margin-top: 1rem; } .aside-illustration { position: absolute; right: 1rem; bottom: 1rem; margin: 0; transform: scale(.7); transform-origin: bottom right; } .login-card { width: 100%; } }
    @media (max-width: 400px) { .login-layout { border-radius: .85rem; } .login-aside { min-height: 12rem; } .login-card { padding: 1.2rem; } }
    @media (prefers-reduced-motion: reduce) { .tabs button, .submit-button { transition: none; } }
  `],
})
export class Login {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly i18n = inject(I18nService);
  readonly registre = inject(StudentRegistryService);
  readonly mode = signal<'etudiant' | 'professeur'>('etudiant');
  readonly erreur = signal('');

  readonly etudiantForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    apogee: ['', [Validators.required, Validators.pattern(/^\d{7}$/)]],
  });
  readonly professeurForm = this.fb.group({
    email: ['prof@est.ma', [Validators.required, Validators.email]],
    motDePasse: ['', Validators.required],
  });

  changerMode(mode: 'etudiant' | 'professeur'): void {
    this.erreur.set('');
    this.mode.set(mode);
  }

  connexionEtudiant(): void {
    this.erreur.set('');
    const { email, apogee } = this.etudiantForm.getRawValue();
    if (!this.auth.connexionEtudiant(email, apogee)) {
      this.erreur.set('etudiantNonInscrit');
      return;
    }
    void this.router.navigate(['/catalogue']);
  }

  connexionProfesseur(): void {
    this.erreur.set('');
    const { email, motDePasse } = this.professeurForm.getRawValue();
    if (!this.auth.connexionProfesseur(email, motDePasse)) {
      this.erreur.set('identifiantsInvalides');
      return;
    }
    void this.router.navigate(['/etudiants']);
  }
}
