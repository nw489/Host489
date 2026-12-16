import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="auth-page">
      <div class="auth-card">

        <div class="auth-logo">F</div>

        <h1>Создай аккаунт</h1>
        <p class="muted">Начни свой путь к лучшей форме</p>

        <form (ngSubmit)="submit()">

          <label>Логин</label>
          <input
            name="username"
            [(ngModel)]="username"
            placeholder="Минимум 3 символа"
            required
            minlength="3"
          >

          <label>Пароль</label>
          <input
            type="password"
            name="password"
            [(ngModel)]="password"
            placeholder="Минимум 6 символов"
            required
            minlength="6"
          >

          <label>Повтори пароль</label>
          <input
            type="password"
            name="confirm"
            [(ngModel)]="confirm"
            placeholder="Повтори пароль"
            required
          >

          <p class="error" *ngIf="error">
            {{ error }}
          </p>

          <button
            class="btn-primary"
            type="submit"
            [disabled]="loading"
          >
            {{ loading ? 'Создание...' : 'Зарегистрироваться' }}
          </button>

        </form>

        <p class="auth-bottom">
          Уже есть аккаунт?
          <a routerLink="/auth/login">Войти</a>
        </p>

      </div>
    </section>
  `,
  styles: [`
    .auth-page {
      min-height: 80vh;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 25px;
    }

    .auth-card {
      width: 100%;
      max-width: 420px;
      padding: 35px;
      background: white;
      border-radius: 14px;
      box-shadow: 0 5px 25px rgba(0,0,0,.06);
    }

    .auth-logo {
      width: 45px;
      height: 45px;
      display: grid;
      place-items: center;
      background: #3478f6;
      color: white;
      border-radius: 12px;
      font-size: 24px;
      font-weight: 800;
      margin-bottom: 20px;
    }

    h1 {
      font-size: 25px;
      margin-bottom: 8px;
    }

    .muted {
      color: #8490a3;
      margin-bottom: 25px;
    }

    label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 7px;
    }

    input {
      width: 100%;
      height: 45px;
      padding: 0 12px;
      margin-bottom: 18px;
      border: 1px solid #dce2ea;
      border-radius: 8px;
      box-sizing: border-box;
    }

    .btn-primary {
      width: 100%;
      height: 46px;
      background: #3478f6;
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
    }

    .btn-primary:disabled {
      opacity: .6;
      cursor: not-allowed;
    }

    .error {
      color: #dc2626;
      margin-bottom: 12px;
    }

    .auth-bottom {
      text-align: center;
      margin-top: 22px;
      color: #8490a3;
    }

    a {
      color: #3478f6;
    }
  `]
})
export class RegisterComponent {
  username = '';
  password = '';
  confirm = '';

  error = '';
  loading = false;

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  submit(): void {
    this.error = '';

    if (this.username.trim().length < 3) {
      this.error = 'Логин должен содержать минимум 3 символа';
      return;
    }

    if (this.password.length < 6) {
      this.error = 'Пароль должен содержать минимум 6 символов';
      return;
    }

    if (this.password !== this.confirm) {
      this.error = 'Пароли не совпадают';
      return;
    }

    if (this.loading) return;

    this.loading = true;

    this.auth.register(
      this.username.trim(),
      this.password
    ).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/cabinet']);
      },

      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.error =
          err.error?.message || 'Ошибка регистрации';
      }
    });
  }
}
