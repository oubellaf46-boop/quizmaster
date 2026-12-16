import { Injectable, computed, inject, signal } from '@angular/core';
import { CompteProfesseur, Utilisateur } from '../../shared/models/utilisateur.model';
import { StudentRegistryService } from './student-registry.service';

const CLE_UTILISATEUR = 'qm_user';
const CLE_PROFESSEURS = 'qm_profs';
const COMPTE_PROFESSEUR_DEMO: CompteProfesseur = {
  email: 'prof@est.ma',
  motDePasse: 'prof123',
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly registreEtudiants = inject(StudentRegistryService);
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
    const emailNormalise = email.trim().toLowerCase();
    const apogeeNormalise = apogee.trim();
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalise) ||
      !/^\d{7}$/.test(apogeeNormalise) ||
      !this.registreEtudiants.estAutorise(emailNormalise, apogeeNormalise)
    ) {
      return false;
    }
    const utilisateur: Utilisateur = {
      email: emailNormalise,
      apogee: apogeeNormalise,
      pseudo: this.registreEtudiants.etudiants().find(etudiant => etudiant.apogee === apogeeNormalise)?.nom
        ?? emailNormalise.split('@')[0]
        ?? emailNormalise,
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
    if (!donnees) return null;
    const utilisateur = JSON.parse(donnees) as Utilisateur;
    if (
      utilisateur.role === 'etudiant' &&
      (!utilisateur.apogee || !this.registreEtudiants.estAutorise(utilisateur.email, utilisateur.apogee))
    ) {
      localStorage.removeItem(CLE_UTILISATEUR);
      return null;
    }
    return utilisateur;
  }
}
