import { Injectable, signal } from '@angular/core';
import { EtudiantAutorise } from '../../shared/models/utilisateur.model';

const CLE_ETUDIANTS = 'qm_etudiants';

@Injectable({ providedIn: 'root' })
export class StudentRegistryService {
  private readonly etudiantsSignal = signal<EtudiantAutorise[]>(this.lireEtudiants());
  readonly etudiants = this.etudiantsSignal.asReadonly();

  ajouter(etudiant: Omit<EtudiantAutorise, 'id'>): boolean {
    const email = etudiant.email.trim().toLowerCase();
    const apogee = etudiant.apogee.trim();
    const nom = etudiant.nom.trim();
    if (
      !nom ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^\d{7}$/.test(apogee) ||
      this.etudiantsSignal().some(item =>
      item.email.toLowerCase() === email || item.apogee === apogee
      )
    ) {
      return false;
    }

    this.enregistrer([...this.etudiantsSignal(), {
      id: crypto.randomUUID(),
      nom,
      email,
      apogee,
    }]);
    return true;
  }

  supprimer(id: string): void {
    this.enregistrer(this.etudiantsSignal().filter(etudiant => etudiant.id !== id));
  }

  estAutorise(email: string, apogee: string): boolean {
    const emailNormalise = email.trim().toLowerCase();
    const apogeeNormalise = apogee.trim();
    return this.etudiantsSignal().some(etudiant =>
      etudiant.email.toLowerCase() === emailNormalise && etudiant.apogee === apogeeNormalise
    );
  }

  private enregistrer(etudiants: EtudiantAutorise[]): void {
    localStorage.setItem(CLE_ETUDIANTS, JSON.stringify(etudiants));
    this.etudiantsSignal.set(etudiants);
  }

  private lireEtudiants(): EtudiantAutorise[] {
    const donnees = localStorage.getItem(CLE_ETUDIANTS);
    return donnees ? JSON.parse(donnees) as EtudiantAutorise[] : [];
  }
}
