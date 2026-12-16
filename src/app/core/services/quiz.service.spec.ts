import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { QuizService } from './quiz.service';
import { Resultat } from '../../shared/models/quiz.model';

describe('QuizService grade tracking', () => {
  let service: QuizService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(QuizService);
    http = TestBed.inject(HttpTestingController);
    http.expectOne('assets/quiz.json').flush([]);
  });

  afterEach(() => {
    http.verify();
  });

  it('stores a normalized grade out of 20', () => {
    service.sauvegarderResultat(creerResultat(7, 10));

    expect(service.getHistorique()[0]?.noteSur20).toBe(14);
    expect(JSON.parse(localStorage.getItem('qm_dernier_resultat') ?? '{}').noteSur20).toBe(14);
  });

  it('keeps the overall average accurate beyond the ten visible history entries', () => {
    for (let index = 0; index < 11; index++) {
      service.sauvegarderResultat(creerResultat(index === 10 ? 0 : 10, 10));
    }

    expect(service.getHistorique()).toHaveLength(10);
    expect(service.getMoyenneGenerale()).toBeCloseTo(18.18, 2);
  });

  it('resets the history and its overall average together', () => {
    service.sauvegarderResultat(creerResultat(10, 10));
    service.effacerHistorique();

    expect(service.getHistorique()).toEqual([]);
    expect(service.getMoyenneGenerale()).toBe(0);
    expect(localStorage.getItem('qm_dernier_resultat')).toBeNull();
  });
});

function creerResultat(score: number, total: number): Resultat {
  return {
    quizId: 'quiz',
    quizTitre: 'Quiz test',
    type: 'quiz',
    score,
    total,
    date: new Date().toISOString(),
    pseudo: 'Test',
    details: [],
  };
}
