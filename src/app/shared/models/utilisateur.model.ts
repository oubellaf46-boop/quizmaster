export type RoleUtilisateur = 'etudiant' | 'professeur';

export interface Utilisateur {
  pseudo: string;
  role: RoleUtilisateur;
  email: string;
  apogee?: string;
}

export interface CompteProfesseur {
  email: string;
  motDePasse: string;
}

export interface EtudiantAutorise {
  id: string;
  nom: string;
  email: string;
  apogee: string;
}
