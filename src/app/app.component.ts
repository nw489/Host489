import { Component, OnInit } from '@angular/core';
import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive,
  Router,
  NavigationEnd
} from '@angular/router';

import { CommonModule } from '@angular/common';
import { Observable, filter, catchError, of } from 'rxjs';

import { AuthService } from './core/auth.service';
import { AuthState } from './core/models';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  template: `
    <header class="header">
      <a routerLink="/home" class="logo">
        FIT<span>PLAN</span>
      </a>

      <nav *ngIf="authState$ | async as auth">
        <ng-container *ngIf="auth.authenticated">
          <a routerLink="/home" routerLinkActive="active">
            Главная
          </a>

          <a routerLink="/cabinet" routerLinkActive="active">
            Мой кабинет
          </a>

          <a *ngIf="auth.role === 'admin'"
             routerLink="/admin"
             routerLinkActive="active">
            Администрирование
          </a>
        </ng-container>

        <ng-container *ngIf="!auth.authenticated">
          <a routerLink="/auth/login">Войти</a>
          <a routerLink="/auth/register" class="register-link">
            Регистрация
          </a>
        </ng-container>
      </nav>

      <button
        *ngIf="(authState$ | async)?.authenticated"
        class="logout-btn"
        (click)="logout()"
        [disabled]="loggingOut">
        {{ loggingOut ? 'Выход...' : 'Выйти' }}
      </button>
    </header>

    <main>
      <router-outlet></router-outlet>
    </main>

    <footer class="footer">
      © {{ currentYear }} FITPLAN. Твой путь к лучшей форме.
    </footer>
  `
})
export class AppComponent implements OnInit {
  authState$: Observable<AuthState>;
  loggingOut = false;
  currentYear = new Date().getFullYear();

  constructor(
    private auth: AuthService,
    private router: Router
  ) {
    this.authState$ = this.auth.state$;
  }

  ngOnInit(): void {
    this.auth.checkAuth().pipe(
      catchError(() => {
        this.auth.clearState();
        return of({ authenticated: false });
      })
    ).subscribe();
  }

  logout(): void {
    if (this.loggingOut) return;

    this.loggingOut = true;

    this.auth.logout().subscribe({
      next: () => {
        this.loggingOut = false;
        this.router.navigate(['/auth/login']);
      },
      error: err => {
        this.loggingOut = false;
        console.error('Ошибка выхода:', err);
      }
    });
  }
}
