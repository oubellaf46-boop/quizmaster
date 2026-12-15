import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TimerService {
  readonly tempsRestant = signal(30);
  readonly enMarche = signal(false);
  private intervalId: ReturnType<typeof setInterval> | undefined;

  demarrer(duree: number, aExpiration?: () => void): void {
    this.arreter();
    this.tempsRestant.set(duree);
    this.enMarche.set(true);
    this.intervalId = setInterval(() => {
      const restant = this.tempsRestant();
      if (restant <= 1) {
        this.tempsRestant.set(0);
        this.arreter();
        aExpiration?.();
        return;
      }
      this.tempsRestant.set(restant - 1);
    }, 1000);
  }

  arreter(): void {
    if (this.intervalId !== undefined) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
    this.enMarche.set(false);
  }
}
