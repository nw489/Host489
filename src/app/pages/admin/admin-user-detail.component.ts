import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { ApiService } from '../../core/api.service';
import { AdminUser, Profile } from '../../core/models';

@Component({
  selector: 'app-admin-user-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="container">
      <button class="back-button" (click)="back()">← Назад к пользователям</button>

      <div *ngIf="loading && !user" class="card empty-state">Загрузка пользователя...</div>
      <p class="alert-error" *ngIf="error && !user">{{ error }}</p>

      <ng-container *ngIf="user">
        <header class="page-heading">
          <span class="eyebrow">УПРАВЛЕНИЕ АККАУНТОМ</span>
          <h1>{{ user.username }}</h1>
          <p>Регистрация: {{ user.createdAt }}</p>
          <span class="badge">{{ user.role }}</span>
        </header>

        <section class="card">
          <h2>Профиль пользователя</h2>

          <div class="grid-2">
            <div class="form-group">
              <label>Возраст</label>
              <input class="form-control" type="number" name="age" [(ngModel)]="profile.age">
            </div>

            <div class="form-group">
              <label>Пол</label>
              <select class="form-control" name="gender" [(ngModel)]="profile.gender">
                <option value="male">Мужской</option>
                <option value="female">Женский</option>
                <option value="other">Не указывать</option>
              </select>
            </div>

            <div class="form-group">
              <label>Рост (см)</label>
              <input class="form-control" type="number" name="height" [(ngModel)]="profile.height">
            </div>

            <div class="form-group">
              <label>Вес (кг)</label>
              <input class="form-control" type="number" step="0.1" name="weight" [(ngModel)]="profile.weight">
            </div>

            <div class="form-group">
              <label>Цель</label>
              <select class="form-control" name="goal" [(ngModel)]="profile.goal">
                <option value="lose">Снижение веса</option>
                <option value="muscle">Набор массы</option>
                <option value="keep">Поддержание формы</option>
              </select>
            </div>

            <div class="form-group">
              <label>Уровень подготовки</label>
              <select class="form-control" name="level" [(ngModel)]="profile.level">
                <option value="beginner">Начинающий</option>
                <option value="medium">Средний</option>
                <option value="advanced">Продвинутый</option>
              </select>
            </div>
          </div>

          <button class="btn btn-primary" (click)="save()" [disabled]="loading">
            Сохранить изменения
          </button>
        </section>

        <section class="card">
          <h2>Статистика</h2>

          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">Завершено тренировок</div>
              <div class="stat-value">{{ user.totalWorkouts ?? 0 }}</div>
            </div>

            <div class="stat-card">
              <div class="stat-label">Текущий вес</div>
              <div class="stat-value">
                {{ user.currentWeight ?? profile.weight ?? '—' }} кг
              </div>
            </div>
          </div>
        </section>

        <section class="card">
          <h2>Управление данными</h2>

          <button class="btn btn-warning" (click)="resetProgress()" [disabled]="loading">
            Сбросить прогресс
          </button>

          <button class="btn btn-danger" (click)="deleteUser()" [disabled]="loading">
            Удалить пользователя
          </button>
        </section>

        <p class="alert-success" *ngIf="message">{{ message }}</p>
        <p class="alert-error" *ngIf="error">{{ error }}</p>
      </ng-container>
    </main>
  `
})
export class AdminUserDetailComponent implements OnInit {
  user: AdminUser | null = null;

  profile: Profile = {
    age: null,
    gender: 'male',
    height: null,
    weight: null,
    goal: 'keep',
    level: 'beginner'
  };

  id = 0;
  loading = false;
  message = '';
  error = '';

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(this.id) || this.id <= 0) {
      this.error = 'Некорректный ID пользователя';
      return;
    }

    this.loadUser();
  }

  loadUser(): void {
    this.loading = true;
    this.error = '';

    this.api.getUser(this.id).subscribe({
      next: data => {
        this.user = data;

        this.profile = {
          age: data.profile?.age ?? null,
          gender: data.profile?.gender ?? 'male',
          height: data.profile?.height ?? null,
          weight: data.profile?.weight ?? null,
          goal: data.profile?.goal ?? 'keep',
          level: data.profile?.level ?? 'beginner'
        };

        this.loading = false;
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || 'Не удалось загрузить пользователя';
      }
    });
  }

  save(): void {
    if (this.loading) return;

    this.message = '';
    this.error = '';

    this.loading = true;

    this.api.updateUserProfile(this.id, this.profile).subscribe({
      next: () => {
        this.loading = false;
        this.message = 'Изменения сохранены';
        this.loadUser();
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || 'Ошибка сохранения';
      }
    });
  }

  resetProgress(): void {
    if (this.loading || !confirm('Сбросить прогресс пользователя?')) return;

    this.loading = true;
    this.message = '';
    this.error = '';

    this.api.resetProgress(this.id).subscribe({
      next: () => {
        this.loading = false;
        this.message = 'Прогресс успешно сброшен';
        this.loadUser();
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || 'Ошибка сброса';
      }
    });
  }

  deleteUser(): void {
    if (this.loading || !confirm('Вы действительно хотите удалить пользователя?')) return;

    this.loading = true;

    this.api.deleteUser(this.id).subscribe({
      next: () => {
        this.router.navigate(['/admin']);
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || 'Ошибка удаления';
      }
    });
  }

  back(): void {
    this.router.navigate(['/admin']);
  }
}
