export interface Reponse {
  texte: string;
  correcte: boolean;
}

export interface Question {
  enonce: string;
  reponses: Reponse[];
}

export interface Quiz {
  id: string;
  titre: string;
  categorie: string;
  difficulte: 'Facile' | 'Moyen' | 'Difficile';
  questions: Question[];
}

export interface Resultat {
  quizId: string;
  quizTitre: string;
  score: number;
  total: number;
  date: string;
  pseudo: string;
  details: { question: string; choixFait: string; estCorrecte: boolean; }[];
}

export interface EntreeClassement {
  pseudo: string;
  score: number;
  date: string;
}