import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="login-card">
      <h1>{{ i18n.t('connexion') }}</h1>
      <div class="tabs" role="group" [attr.aria-label]="i18n.t('typeUtilisateur')">
        <button type="button" [class.active]="mode() === 'etudiant'" (click)="mode.set('etudiant')">
          {{ i18n.t('etudiant') }}
        </button>
        <button type="button" [class.active]="mode() === 'professeur'" (click)="mode.set('professeur')">
          {{ i18n.t('professeur') }}
        </button>
      </div>

      @if (mode() === 'etudiant') {
        <form [formGroup]="etudiantForm" (ngSubmit)="connexionEtudiant()">
          <label for="student-email">{{ i18n.t('email') }}</label>
          <input id="student-email" type="email" formControlName="email" autocomplete="email" required>
          <label for="apogee">{{ i18n.t('apogee') }}</label>
          <input id="apogee" type="text" formControlName="apogee" inputmode="numeric" autocomplete="off" required>
          @if (erreur()) { <p class="error" role="alert">{{ i18n.t(erreur()!) }}</p> }
          <button type="submit" [disabled]="etudiantForm.invalid">{{ i18n.t('seConnecter') }}</button>
        </form>
      } @else {
        <form [formGroup]="professeurForm" (ngSubmit)="connexionProfesseur()">
          <label for="teacher-email">{{ i18n.t('email') }}</label>
          <input id="teacher-email" type="email" formControlName="email" autocomplete="username" required>
          <label for="password">{{ i18n.t('motDePasse') }}</label>
          <input id="password" type="password" formControlName="motDePasse" autocomplete="current-password" required>
          @if (erreur()) { <p class="error" role="alert">{{ i18n.t(erreur()!) }}</p> }
          <button type="submit" [disabled]="professeurForm.invalid">{{ i18n.t('seConnecter') }}</button>
        </form>
      }
      <a routerLink="/catalogue">{{ i18n.t('retourCatalogue') }}</a>
    </section>
  `,
  styles: [`
    .login-card { max-width: 28rem; margin: 2rem auto; padding: clamp(1.25rem, 5vw, 2rem); border: 1px solid #dfe3f2; border-radius: .75rem; box-shadow: 0 8px 24px #17255412; }
    h1 { margin-top: 0; color: #27367f; }
    .tabs { display: flex; gap: .5rem; margin-bottom: 1.25rem; }
    form { display: grid; gap: .65rem; }
    input { min-height: 2.75rem; border: 1px solid #aeb8d9; border-radius: .35rem; padding: .5rem .7rem; font: inherit; }
    button { min-height: 2.75rem; border: 0; border-radius: .35rem; padding: .5rem .9rem; background: #3f51b5; color: white; font: inherit; font-weight: 700; cursor: pointer; }
    button:disabled { opacity: .55; cursor: not-allowed; }
    .tabs button { background: #e9ebf6; color: #27367f; }
    .tabs button.active { background: #3f51b5; color: white; }
    .error { margin: .25rem 0; color: #b42318; }
    a { display: inline-block; margin-top: 1rem; color: #27367f; }
  `],
})
export class Login {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly i18n = inject(I18nService);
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

  connexionEtudiant(): void {
    this.erreur.set('');
    const { email, apogee } = this.etudiantForm.getRawValue();
    if (!this.auth.connexionEtudiant(email, apogee)) {
      this.erreur.set('identifiantsInvalides');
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
    void this.router.navigate(['/creer']);
  }
}
