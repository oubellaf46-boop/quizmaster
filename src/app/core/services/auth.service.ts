import { Injectable, computed, signal } from '@angular/core';
import { CompteProfesseur, Utilisateur } from '../../shared/models/utilisateur.model';

const CLE_UTILISATEUR = 'qm_user';
const CLE_PROFESSEURS = 'qm_profs';
const COMPTE_PROFESSEUR_DEMO: CompteProfesseur = {
  email: 'prof@est.ma',
  motDePasse: 'prof123',
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly utilisateurSignal = signal<Utilisateur | null>(this.lireUtilisateur());
  readonly utilisateur = this.utilisateurSignal.asReadonly();
  readonly connecte = computed(() => this.utilisateurSignal() !== null);
  readonly estProfesseur = computed(() => this.utilisateurSignal()?.role === 'professeur');

  constructor() {
    if (localStorage.getItem(CLE_PROFESSEURS) === null) {
      localStorage.setItem(CLE_PROFESSEURS, JSON.stringify([COMPTE_PROFESSEUR_DEMO]));
    }
  }

  connexionEtudiant(email: string, apogee: string): boolean {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{7}$/.test(apogee)) {
      return false;
    }
    const utilisateur: Utilisateur = {
      email,
      apogee,
      pseudo: email.split('@')[0] || email,
      role: 'etudiant',
    };
    this.enregistrerUtilisateur(utilisateur);
    return true;
  }

  connexionProfesseur(email: string, motDePasse: string): boolean {
    const professeurs = JSON.parse(localStorage.getItem(CLE_PROFESSEURS) ?? '[]') as CompteProfesseur[];
    if (!professeurs.some(prof => prof.email === email && prof.motDePasse === motDePasse)) {
      return false;
    }
    this.enregistrerUtilisateur({
      email,
      pseudo: email.split('@')[0] || email,
      role: 'professeur',
    });
    return true;
  }

  deconnexion(): void {
    localStorage.removeItem(CLE_UTILISATEUR);
    this.utilisateurSignal.set(null);
  }

  private enregistrerUtilisateur(utilisateur: Utilisateur): void {
    localStorage.setItem(CLE_UTILISATEUR, JSON.stringify(utilisateur));
    this.utilisateurSignal.set(utilisateur);
  }

  private lireUtilisateur(): Utilisateur | null {
    const donnees = localStorage.getItem(CLE_UTILISATEUR);
    return donnees ? JSON.parse(donnees) as Utilisateur : null;
  }
}
