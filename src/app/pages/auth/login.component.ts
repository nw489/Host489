import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-box">
      <h2>С возвращением!</h2>
      <p class="subtitle">Войди в свой аккаунт FitPlan</p>

      <form (ngSubmit)="submit()">
        <label>Логин</label>
        <input
          [(ngModel)]="username"
          name="username"
          placeholder="Введите логин"
          required
        >

        <label>Пароль</label>
        <input
          [(ngModel)]="password"
          name="password"
          type="password"
          placeholder="Введите пароль"
          required
        >

        <p class="err" *ngIf="error">{{ error }}</p>

        <button type="submit" [disabled]="loading">
          {{ loading ? 'Вход...' : 'Войти в аккаунт' }}
        </button>
      </form>

      <p class="bottom">
        Нет аккаунта?
        <a routerLink="/auth/register">Зарегистрироваться</a>
      </p>
    </div>
  `,
  styles: [`
    .auth-box {
      max-width: 420px;
      margin: 70px auto;
      padding: 35px;
      background: white;
      border-radius: 14px;
      box-shadow: 0 5px 25px rgba(0,0,0,.06);
    }

    h2 {
      margin-bottom: 8px;
    }

    .subtitle {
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

    button {
      width: 100%;
      height: 46px;
      background: #3478f6;
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
    }

    button:disabled {
      opacity: .6;
      cursor: not-allowed;
    }

    .bottom {
      margin-top: 22px;
      text-align: center;
      color: #8490a3;
    }

    .bottom a {
      color: #3478f6;
    }

    .err {
      color: #dc2626;
      margin-bottom: 12px;
    }
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  error = '';
  loading = false;

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  submit(): void {
    this.error = '';

    if (!this.username.trim() || !this.password) {
      this.error = 'Заполни все поля';
      return;
    }

    if (this.loading) return;

    this.loading = true;

    this.auth.login(this.username.trim(), this.password).subscribe({
      next: (response) => {
        this.loading = false;
        console.log('LOGIN RESPONSE:', response);

        const role = response.user?.role ?? response.role ?? 'user';

        this.router.navigate([
          role === 'admin' ? '/admin' : '/cabinet'
        ]);
      },

      error: (err: HttpErrorResponse) => {
        this.loading = false;
        console.error('LOGIN ERROR:', err);

        if (err.status === 0) {
          this.error = 'Сервер недоступен. Проверь, запущен ли backend на localhost:3000';
        } else if (err.status === 401 || err.status === 400) {
          this.error = err.error?.message || 'Неверный логин или пароль';
        } else {
          this.error = err.error?.message || `Ошибка ${err.status}`;
        }
      }
    });
  }
}
