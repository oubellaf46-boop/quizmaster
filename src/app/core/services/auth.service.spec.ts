import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [AuthService] });
  });

  it('accepts a student Apogee number with seven digits', () => {
    const auth = TestBed.inject(AuthService);

    expect(auth.connexionEtudiant('etudiant@etu.ma', '2612345')).toBe(true);
    expect(auth.utilisateur()).toMatchObject({
      email: 'etudiant@etu.ma',
      apogee: '2612345',
      role: 'etudiant',
    });
  });

  it('rejects a student Apogee number with the wrong length', () => {
    const auth = TestBed.inject(AuthService);

    expect(auth.connexionEtudiant('etudiant@etu.ma', '12345')).toBe(false);
    expect(auth.utilisateur()).toBeNull();
  });

  it('accepts the configured demo professor account', () => {
    const auth = TestBed.inject(AuthService);

    expect(auth.connexionProfesseur('prof@est.ma', 'prof123')).toBe(true);
    expect(auth.estProfesseur()).toBe(true);
  });
});
