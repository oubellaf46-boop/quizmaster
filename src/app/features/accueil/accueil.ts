import { Component, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/services/i18n.service';

@Component({
  selector: 'app-accueil',
  imports: [NgOptimizedImage, RouterLink],
  template: `
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">{{ i18n.t('plateformeApprentissage') }}</p>
        <h1>{{ i18n.t('bonjour') }} <span>QuizMaster</span></h1>
        <p class="intro">{{ i18n.t('accueilIntro') }}</p>
        <div class="actions">
          <a class="primary" routerLink="/catalogue">{{ i18n.t('voirCatalogue') }} <span aria-hidden="true">→</span></a>
          <a class="secondary" routerLink="/login">{{ i18n.t('commencer') }}</a>
        </div>
        <div class="features">
          <div><span class="feature-icon" aria-hidden="true">✓</span><span>{{ i18n.t('quizEtExamens') }}</span></div>
          <div><span class="feature-icon" aria-hidden="true">◷</span><span>{{ i18n.t('suiviProgres') }}</span></div>
          <div><span class="feature-icon" aria-hidden="true">▤</span><span>{{ i18n.t('apprentissageInteractif') }}</span></div>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="orbit orbit-one"></div>
        <div class="orbit orbit-two"></div>
        <img ngSrc="assets/quizmaster-logo.svg" width="184" height="184" alt="" priority>
        <div class="floating-note note-top"><span>✓</span> {{ i18n.t('pretAEtudier') }}</div>
        <div class="floating-note note-bottom"><span>✦</span> Quiz · Test · Exam</div>
      </div>
    </section>
  `,
  styles: [`
    .hero { display: grid; min-height: min(680px, calc(100vh - 8rem)); grid-template-columns: minmax(0, 1.2fr) minmax(16rem, .8fr); align-items: center; gap: clamp(2rem, 8vw, 6rem); padding: clamp(1.5rem, 5vw, 4rem); overflow: hidden; border: 1px solid #d5e5f0; border-radius: 1.5rem; background: linear-gradient(125deg, #ffffffed, #eaf6ffcc); box-shadow: 0 22px 65px #0c234012; }
    .hero-copy { position: relative; z-index: 1; animation: enter-up .65s ease both; }
    .eyebrow { color: var(--color-blue-dark); font-size: .82rem; font-weight: 850; letter-spacing: .14em; text-transform: uppercase; }
    h1 { max-width: 12ch; margin: .5rem 0 1rem; color: var(--color-ink); font-size: clamp(2.4rem, 6vw, 4.7rem); letter-spacing: -.06em; line-height: 1.03; }
    h1 span { color: var(--color-blue); }
    .intro { max-width: 35rem; color: var(--color-muted); font-size: clamp(1rem, 2vw, 1.2rem); line-height: 1.7; }
    .actions { display: flex; flex-wrap: wrap; gap: .75rem; margin-top: 1.6rem; }
    .actions a { display: inline-flex; min-height: 3rem; align-items: center; justify-content: center; gap: .5rem; padding: .7rem 1rem; border-radius: .55rem; font-weight: 800; text-decoration: none; transition: transform .18s ease, box-shadow .18s ease; }
    .actions a:hover { transform: translateY(-2px); }
    .primary { background: var(--color-blue); color: white; box-shadow: 0 8px 18px #087dcc35; }
    .secondary { border: 1px solid var(--color-line-strong); background: white; color: var(--color-ink-soft); }
    .features { display: flex; flex-wrap: wrap; gap: 1rem 1.3rem; margin-top: 2rem; color: var(--color-ink-soft); font-size: .87rem; font-weight: 700; }
    .features > div { display: inline-flex; align-items: center; gap: .45rem; }
    .feature-icon { display: grid; width: 1.5rem; aspect-ratio: 1; place-items: center; border-radius: 50%; background: #dff3ff; color: var(--color-blue-dark); font-weight: 900; }
    .hero-art { position: relative; display: grid; min-height: 20rem; place-items: center; isolation: isolate; }
    .hero-art > img { z-index: 1; width: clamp(9rem, 20vw, 12rem); height: auto; filter: drop-shadow(0 22px 22px #07345b35); animation: float-book 5s ease-in-out infinite; }
    .orbit { position: absolute; width: min(30vw, 20rem); aspect-ratio: 1; border: 1px solid #148bd32b; border-radius: 50%; }
    .orbit-one { transform: scale(1.2); }
    .orbit-two { transform: scale(.88); border-style: dashed; }
    .floating-note { position: absolute; z-index: 2; padding: .75rem .9rem; border: 1px solid #d6e8f4; border-radius: .7rem; background: #fffffff0; box-shadow: 0 10px 24px #0c23401c; color: var(--color-ink-soft); font-size: .88rem; font-weight: 800; animation: enter-up .8s .15s ease both; }
    .floating-note span { color: var(--color-blue); }
    .note-top { top: 16%; right: 0; }
    .note-bottom { bottom: 17%; left: 0; }
    @media (max-width: 760px) { .hero { min-height: 0; grid-template-columns: 1fr; gap: 1rem; } .hero-art { min-height: 16rem; } .orbit { width: min(68vw, 17rem); } .hero-art > img { width: 9rem; } }
    @media (max-width: 400px) { .hero { padding: 1.2rem; border-radius: 1rem; } .features { display: grid; gap: .65rem; } .floating-note { font-size: .75rem; } }
    @media (prefers-reduced-motion: reduce) { .hero-art > img { animation: none; } .actions a { transition: none; } }
  `],
})
export class Accueil {
  readonly i18n = inject(I18nService);
}
