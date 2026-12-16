import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { CreerQuiz } from './creer-quiz';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { QuizService } from '../../core/services/quiz.service';

describe('CreerQuiz question limits', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreerQuiz],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { utilisateur: () => null } },
        { provide: QuizService, useValue: { ajouterQuiz: vi.fn() } },
        {
          provide: I18nService,
          useValue: { langue: signal('fr'), t: (key: string) => key, setLangue: () => undefined },
        },
      ],
    }).compileComponents();
  });

  it('starts with the required ten questions and prevents removing below the minimum', () => {
    const component = TestBed.createComponent(CreerQuiz).componentInstance;

    expect(component.questions.length).toBe(10);
    component.supprimerQuestion(0);
    expect(component.questions.length).toBe(10);
  });

  it('allows adding questions up to forty, but no more', () => {
    const component = TestBed.createComponent(CreerQuiz).componentInstance;

    for (let count = 0; count < 35; count++) {
      component.ajouterQuestion();
    }
    component.ajouterQuestion();

    expect(component.questions.length).toBe(40);
  });
});
