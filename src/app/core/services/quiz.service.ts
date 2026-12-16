import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { EntreeClassement, Question, Quiz, Resultat, TypeQuiz } from '../../shared/models/quiz.model';
import { calculerNoteSur20 } from '../../shared/utils/resultat.utils';

interface StatistiquesNotes {
  somme: number;
  nombre: number;
}

type QuizStocke = Omit<Quiz, 'type' | 'questions'> & {
  type?: TypeQuiz;
  questions: Array<Omit<Question, 'id'> & { id?: string }>;
};

@Injectable({ providedIn: 'root' })
export class QuizService {
  private readonly http = inject(HttpClient);
  private readonly quizzesSignal = signal<Quiz[]>(this.lireQuizPersonnalises());
  readonly quizzes = this.quizzesSignal.asReadonly();

  constructor() {
    this.chargerQuizzes();
  }

  ajouterQuiz(nouveauQuiz: Quiz): void {
    const quizPersonnalises = this.lireQuizPersonnalises();
    if (this.quizzesSignal().some(quiz => quiz.id === nouveauQuiz.id)) {
      throw new Error(`Un quiz avec l'identifiant "${nouveauQuiz.id}" existe déjà.`);
    }
    const misAJour = [...quizPersonnalises, nouveauQuiz];
    localStorage.setItem('qm_quizzes', JSON.stringify(misAJour));
    this.quizzesSignal.update(quizzes => [...quizzes, nouveauQuiz]);
  }

  getQuizById(id: string): Quiz | undefined {
    return this.quizzesSignal().find(quiz => quiz.id === id);
  }

  sauvegarderResultat(resultat: Resultat): void {
    const historique = this.getHistorique();
    const noteSur20 = calculerNoteSur20(resultat.score, resultat.total);
    const resultatNote = { ...resultat, noteSur20 };
    const statistiques = this.lireStatistiquesNotes(historique);
    const statistiquesActualisees = {
      somme: statistiques.somme + noteSur20,
      nombre: statistiques.nombre + 1,
    };
    historique.unshift(resultatNote);
    localStorage.setItem('qm_historique', JSON.stringify(historique.slice(0, 10)));
    localStorage.setItem('qm_dernier_resultat', JSON.stringify(resultatNote));
    localStorage.setItem('qm_statistiques_notes', JSON.stringify(statistiquesActualisees));
  }

  getHistorique(): Resultat[] {
    const historique = localStorage.getItem('qm_historique');
    return historique ? JSON.parse(historique) as Resultat[] : [];
  }

  effacerHistorique(): void {
    localStorage.removeItem('qm_historique');
    localStorage.removeItem('qm_dernier_resultat');
    localStorage.removeItem('qm_statistiques_notes');
  }

  getMoyenneGenerale(): number {
    const statistiques = this.lireStatistiquesNotes(this.getHistorique());
    return statistiques.nombre > 0
      ? Math.round((statistiques.somme / statistiques.nombre) * 100) / 100
      : 0;
  }

  ajouterAuClassement(quizId: string, pseudo: string, score: number): void {
    const classements = this.getClassements();
    const entrees = [...(classements[quizId] ?? []), {
      pseudo,
      score,
      date: new Date().toISOString(),
    }];
    classements[quizId] = entrees.sort((a, b) => b.score - a.score).slice(0, 5);
    localStorage.setItem('qm_classements', JSON.stringify(classements));
  }

  getClassement(quizId: string): EntreeClassement[] {
    return this.getClassements()[quizId] ?? [];
  }

  private chargerQuizzes(): void {
    this.http.get<Quiz[]>('assets/quiz.json').subscribe({
      next: quizInitiaux => {
        const quizPersonnalises = this.lireQuizPersonnalises();
        const idsPersonnalises = new Set(quizPersonnalises.map(quiz => quiz.id));
        this.quizzesSignal.set([
          ...quizInitiaux.filter(quiz => !idsPersonnalises.has(quiz.id)),
          ...quizPersonnalises,
        ]);
      },
      error: erreur => console.error('Erreur lors du chargement de assets/quiz.json', erreur),
    });
  }

  private lireQuizPersonnalises(): Quiz[] {
    const quiz = localStorage.getItem('qm_quizzes');
    if (!quiz) return [];
    const stockes = JSON.parse(quiz) as QuizStocke[];
    return stockes.map(quizStocke => ({
      ...quizStocke,
      type: quizStocke.type ?? 'quiz',
      questions: quizStocke.questions.map((question, index) => ({
        ...question,
        id: question.id ?? `${quizStocke.id}-question-${index + 1}`,
      })),
    }));
  }

  private getClassements(): Record<string, EntreeClassement[]> {
    const donnees = localStorage.getItem('qm_classements');
    return donnees ? JSON.parse(donnees) as Record<string, EntreeClassement[]> : {};
  }

  private lireStatistiquesNotes(historique: Resultat[]): StatistiquesNotes {
    const donnees = localStorage.getItem('qm_statistiques_notes');
    if (donnees) {
      const statistiques = JSON.parse(donnees) as Partial<StatistiquesNotes>;
      if (
        typeof statistiques.somme === 'number' &&
        Number.isFinite(statistiques.somme) &&
        typeof statistiques.nombre === 'number' &&
        Number.isInteger(statistiques.nombre) &&
        statistiques.nombre >= 0
      ) {
        return { somme: statistiques.somme, nombre: statistiques.nombre };
      }
    }

    return historique.reduce<StatistiquesNotes>((accumule, resultat) => ({
      somme: accumule.somme + (resultat.noteSur20 ?? calculerNoteSur20(resultat.score, resultat.total)),
      nombre: accumule.nombre + 1,
    }), { somme: 0, nombre: 0 });
  }
}
