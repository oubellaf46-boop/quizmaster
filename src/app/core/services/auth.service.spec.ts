import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { StudentRegistryService } from './student-registry.service';

describe('AuthService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [AuthService] });
  });

  it('requires an exact registered student email and Apogee number', () => {
    const auth = TestBed.inject(AuthService);
    const registre = TestBed.inject(StudentRegistryService);

    expect(auth.connexionEtudiant('etudiant@etu.ma', '2612345')).toBe(false);
    registre.ajouter({ nom: 'Étudiant de test', email: 'etudiant@etu.ma', apogee: '2612345' });
    expect(auth.connexionEtudiant('ETUDIANT@etu.ma', '2612345')).toBe(true);
    expect(auth.utilisateur()).toMatchObject({
      email: 'etudiant@etu.ma',
      apogee: '2612345',
      role: 'etudiant',
      pseudo: 'Étudiant de test',
    });
  });

  it('rejects a student Apogee number with the wrong length', () => {
    const auth = TestBed.inject(AuthService);
    TestBed.inject(StudentRegistryService).ajouter({
      nom: 'Étudiant de test',
      email: 'etudiant@etu.ma',
      apogee: '2612345',
    });

    expect(auth.connexionEtudiant('etudiant@etu.ma', '12345')).toBe(false);
    expect(auth.utilisateur()).toBeNull();
  });

  it('rejects duplicate student emails or Apogee numbers', () => {
    const registre = TestBed.inject(StudentRegistryService);
    expect(registre.ajouter({ nom: 'Un', email: 'etudiant@etu.ma', apogee: '2612345' })).toBe(true);
    expect(registre.ajouter({ nom: 'Deux', email: 'ETUDIANT@etu.ma', apogee: '2698765' })).toBe(false);
    expect(registre.ajouter({ nom: 'Trois', email: 'autre@etu.ma', apogee: '2612345' })).toBe(false);
  });

  it('accepts the configured demo professor account', () => {
    const auth = TestBed.inject(AuthService);

    expect(auth.connexionProfesseur('prof@est.ma', 'prof123')).toBe(true);
    expect(auth.estProfesseur()).toBe(true);
  });
});
