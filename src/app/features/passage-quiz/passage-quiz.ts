import { Component, EffectRef, Injector, OnDestroy, OnInit, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { QuizService } from '../../core/services/quiz.service';
import { TimerService } from '../../core/services/timer.service';
import { UiStateService } from '../../core/services/ui-state.service';
import { DetailResultat, Question, Quiz, Resultat, TypeQuiz } from '../../shared/models/quiz.model';

@Component({
  selector: 'app-passage-quiz',
  imports: [RouterLink],
  templateUrl: './passage-quiz.html',
  styleUrl: './passage-quiz.scss',
})
export class PassageQuiz implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly quizService = inject(QuizService);
  private readonly auth = inject(AuthService);
  private readonly uiState = inject(UiStateService);
  readonly i18n = inject(I18nService);
  readonly timer = inject(TimerService);

  readonly quiz = signal<Quiz | null>(null);
  readonly type = signal<TypeQuiz>('quiz');
  readonly questionIndex = signal(0);
  readonly selectedIndex = signal<number | null>(null);
  readonly details = signal<DetailResultat[]>([]);
  readonly tricheDetectee = signal(false);
  readonly quizTermine = signal(false);
  readonly questionCourante = computed<Question | undefined>(
    () => this.quiz()?.questions[this.questionIndex()],
  );
  private visibilityHandler: (() => void) | undefined;
  private quizWatch: EffectRef | undefined;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    const quiz = this.quizService.getQuizById(id);
    if (quiz) {
      this.initialiserQuiz(quiz);
      return;
    }

    this.quizWatch = effect(() => {
      const charge = this.quizService.quizzes().find(item => item.id === id);
      if (charge) {
        this.quizWatch?.destroy();
        this.initialiserQuiz(charge);
      }
    }, { injector: this.injector });
  }

  ngOnDestroy(): void {
    this.timer.arreter();
    if (this.visibilityHandler) {
      document.removeEventListener('visibilitychange', this.visibilityHandler);
    }
    this.uiState.modeExamenActif.set(false);
  }

  choisirReponse(index: number): void {
    if (this.selectedIndex() !== null || this.quizTermine()) return;
    this.selectedIndex.set(index);
    this.timer.arreter();
  }

  questionSuivante(): void {
    this.avancerQuestion();
  }

  questionSuivanteForcee(): void {
    if (this.quizTermine()) return;
    this.avancerQuestion();
  }

  private initialiserQuiz(quiz: Quiz): void {
    if (this.quiz()) return;
    this.quiz.set(quiz);
    this.type.set(quiz.type ?? 'quiz');
    if (this.type() === 'test' || this.type() === 'exam') {
      this.uiState.modeExamenActif.set(true);
    }
    if (this.type() === 'exam') {
      this.visibilityHandler = () => {
        if (document.hidden && this.type() === 'exam' && !this.quizTermine()) {
          this.tricheDetectee.set(true);
          this.questionSuivanteForcee();
        }
      };
      document.addEventListener('visibilitychange', this.visibilityHandler);
    }
    this.demarrerTimer();
  }

  private avancerQuestion(): void {
    const quiz = this.quiz();
    const question = this.questionCourante();
    if (!quiz || !question || this.quizTermine()) return;

    const choix = this.selectedIndex();
    const reponse = choix === null ? undefined : question.reponses[choix];
    this.details.update(details => [...details, {
      question: question.enonce,
      choixFait: reponse?.texte ?? this.i18n.t('aucuneReponse'),
      estCorrecte: reponse?.correcte ?? false,
      explication: question.explication,
    }]);

    if (this.questionIndex() + 1 >= quiz.questions.length) {
      this.terminerQuiz(quiz);
      return;
    }
    this.questionIndex.update(index => index + 1);
    this.selectedIndex.set(null);
    this.demarrerTimer();
  }

  private terminerQuiz(quiz: Quiz): void {
    if (this.quizTermine()) return;
    this.quizTermine.set(true);
    this.timer.arreter();
    const utilisateur = this.auth.utilisateur();
    const details = this.details();
    const resultat: Resultat = {
      quizId: quiz.id,
      quizTitre: quiz.titre,
      type: this.type(),
      score: details.filter(detail => detail.estCorrecte).length,
      total: quiz.questions.length,
      date: new Date().toISOString(),
      pseudo: utilisateur?.pseudo ?? 'Anonyme',
      etudiantEmail: utilisateur?.email,
      apogee: utilisateur?.apogee,
      details,
      tricheDetectee: this.tricheDetectee(),
    };
    this.quizService.sauvegarderResultat(resultat);
    this.quizService.ajouterAuClassement(quiz.id, resultat.pseudo, resultat.score);
    void this.router.navigate(['/resultats']);
  }

  private demarrerTimer(): void {
    this.timer.demarrer(30, () => {
      if (this.type() === 'exam') {
        this.questionSuivanteForcee();
      } else {
        this.avancerQuestion();
      }
    });
  }
}
