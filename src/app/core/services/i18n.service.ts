import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';

export type Langue = 'fr' | 'en' | 'ar';
type Dictionnaire = Record<string, string>;
type Dictionnaires = Partial<Record<Langue, Dictionnaire>>;

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly http = inject(HttpClient);
  readonly langue = signal<Langue>(this.langueInitiale());
  private readonly dictionnaires = signal<Dictionnaires>({});

  constructor() {
    this.chargerTraductions();
    this.appliquerDirection(this.langue());
  }

  t(cle: string): string {
    return this.dictionnaires()[this.langue()]?.[cle]
      ?? this.dictionnaires().fr?.[cle]
      ?? cle;
  }

  setLangue(langue: Langue): void {
    this.langue.set(langue);
    localStorage.setItem('qm_langue', langue);
    this.appliquerDirection(langue);
  }

  private langueInitiale(): Langue {
    const langue = localStorage.getItem('qm_langue');
    return langue === 'en' || langue === 'ar' ? langue : 'fr';
  }

  private appliquerDirection(langue: Langue): void {
    document.documentElement.dir = langue === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = langue;
  }

  private chargerTraductions(): void {
    for (const langue of ['fr', 'en', 'ar'] as const) {
      this.http.get<Dictionnaire>(`assets/i18n/${langue}.json`).subscribe({
        next: dictionnaire => this.dictionnaires.update(actuel => ({ ...actuel, [langue]: dictionnaire })),
        error: erreur => console.error(`Impossible de charger les traductions ${langue}`, erreur),
      });
    }
  }
}
