import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PassageQuiz } from './passage-quiz';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { QuizService } from '../../core/services/quiz.service';
import { TimerService } from '../../core/services/timer.service';
import { UiStateService } from '../../core/services/ui-state.service';
import { Quiz } from '../../shared/models/quiz.model';

const quizExamen: Quiz = {
  id: 'examen-test',
  titre: 'Examen de test',
  categorie: 'Test',
  difficulte: 'Facile',
  type: 'exam',
  questions: [
    {
      id: 'q1',
      enonce: 'Question une ?',
      reponses: [{ texte: 'Réponse correcte', correcte: true }, { texte: 'Réponse fausse', correcte: false }],
      explication: 'Justification une',
    },
    {
      id: 'q2',
      enonce: 'Question deux ?',
      reponses: [{ texte: 'Réponse correcte', correcte: true }, { texte: 'Réponse fausse', correcte: false }],
      explication: 'Justification deux',
    },
  ],
};

describe('PassageQuiz exam mode', () => {
  const timer = {
    tempsRestant: signal(30),
    enMarche: signal(false),
    demarrer: vi.fn(),
    arreter: vi.fn(),
  };
  const quizService = {
    quizzes: signal([quizExamen]),
    getQuizById: vi.fn(() => quizExamen),
    sauvegarderResultat: vi.fn(),
    ajouterAuClassement: vi.fn(),
  };
  const authService = {
    utilisateur: () => ({ pseudo: 'etudiant', email: 'etudiant@etu.ma', apogee: '2612345', role: 'etudiant' }),
  };

  beforeEach(async () => {
    quizExamen.type = 'exam';
    quizService.sauvegarderResultat.mockClear();
    quizService.ajouterAuClassement.mockClear();
    timer.demarrer.mockClear();
    timer.arreter.mockClear();
    await TestBed.configureTestingModule({
      imports: [PassageQuiz],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => quizExamen.id } } } },
        { provide: QuizService, useValue: quizService },
        { provide: AuthService, useValue: authService },
        { provide: TimerService, useValue: timer },
        UiStateService,
        {
          provide: I18nService,
          useValue: { langue: signal('fr'), t: (key: string) => key, setLangue: () => undefined },
        },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    Reflect.deleteProperty(document, 'hidden');
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  it('does not show answer correctness during the exam', () => {
    const fixture = TestBed.createComponent(PassageQuiz);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    expect(TestBed.inject(UiStateService).modeExamenActif()).toBe(true);
    component.choisirReponse(0);
    fixture.detectChanges();

    const panel = fixture.nativeElement as HTMLElement;
    expect(panel.querySelector('.answer.selected')).not.toBeNull();
    expect(panel.querySelector('.answer.correct, .answer.wrong')).toBeNull();
    expect(panel.querySelector('.explanation')).toBeNull();
  });

  it('shows immediate correction and explanation in test mode', () => {
    quizExamen.type = 'test';
    const fixture = TestBed.createComponent(PassageQuiz);
    fixture.detectChanges();

    fixture.componentInstance.choisirReponse(1);
    fixture.detectChanges();

    const panel = fixture.nativeElement as HTMLElement;
    expect(panel.querySelector('.answer.wrong')).not.toBeNull();
    expect(panel.querySelector('.explanation')?.textContent).toContain('Justification une');
    expect(TestBed.inject(UiStateService).modeExamenActif()).toBe(true);
    fixture.destroy();
  });

  it('forces the next question on tab changes and stores an unanswered response', () => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    const fixture = TestBed.createComponent(PassageQuiz);
    const router = TestBed.inject(Router);
    const uiState = TestBed.inject(UiStateService);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    document.dispatchEvent(new Event('visibilitychange'));
    fixture.detectChanges();

    expect(fixture.componentInstance.tricheDetectee()).toBe(true);
    expect(fixture.componentInstance.questionIndex()).toBe(1);
    expect(fixture.componentInstance.details()[0]?.choixFait).toBe('aucuneReponse');

    document.dispatchEvent(new Event('visibilitychange'));
    expect(quizService.sauvegarderResultat).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'exam', tricheDetectee: true, total: 2 }),
    );
    expect(quizService.ajouterAuClassement).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/resultats']);
    fixture.destroy();
    expect(uiState.modeExamenActif()).toBe(false);
  });
});
