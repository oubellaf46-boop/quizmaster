export type TypeQuiz = 'quiz' | 'test' | 'exam';
export type Difficulte = 'Facile' | 'Moyen' | 'Difficile';

export interface Reponse {
  texte: string;
  correcte: boolean;
}

export interface Question {
  id: string;
  enonce: string;
  reponses: Reponse[];
  explication?: string;
}

export interface Quiz {
  id: string;
  titre: string;
  categorie: string;
  difficulte: Difficulte;
  type: TypeQuiz;
  questions: Question[];
  creePar?: string;
}

export interface DetailResultat {
  question: string;
  choixFait: string;
  estCorrecte: boolean;
  explication?: string;
}

export interface Resultat {
  quizId: string;
  quizTitre: string;
  type: TypeQuiz;
  score: number;
  total: number;
  noteSur20?: number;
  date: string;
  pseudo: string;
  etudiantEmail?: string;
  apogee?: string;
  details: DetailResultat[];
  tricheDetectee?: boolean;
}

export interface EntreeClassement {
  pseudo: string;
  score: number;
  date: string;
}
