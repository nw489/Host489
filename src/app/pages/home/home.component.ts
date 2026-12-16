
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Profile } from '../../core/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="page-heading">
        <h1>Создание профиля</h1>
        <p>Настрой персональную программу тренировок.</p>
      </div>

      <section class="card form-card">
        <div class="section-heading">
          <div>
            <h2>Основная информация</h2>
            <p class="muted">Расскажи немного о себе.</p>
          </div>
          <span class="step">01 / 01</span>
        </div>

        <form (ngSubmit)="save()">
          <div class="grid-2">
            <div class="form-group">
              <label>Возраст</label>
              <input class="form-control" type="number"
                     name="age" [(ngModel)]="profile.age"
                     min="14" max="100" required>
            </div>

            <div class="form-group">
              <label>Пол</label>
              <select class="form-control"
                      name="gender" [(ngModel)]="profile.gender">
                <option value="male">Мужской</option>
                <option value="female">Женский</option>
                <option value="other">Не указывать</option>
              </select>
            </div>

            <div class="form-group">
              <label>Рост (см)</label>
              <input class="form-control" type="number"
                     name="height" [(ngModel)]="profile.height"
                     min="100" max="250" required>
            </div>

            <div class="form-group">
              <label>Вес (кг)</label>
              <input class="form-control" type="number"
                     name="weight" [(ngModel)]="profile.weight"
                     min="25" max="300" step="0.1" required>
            </div>
          </div>

          <div class="form-group">
            <label>Твоя цель</label>
            <select class="form-control"
                    name="goal" [(ngModel)]="profile.goal">
              <option value="lose">Снижение веса</option>
              <option value="muscle">Набор мышечной массы</option>
              <option value="keep">Поддержание формы</option>
            </select>
          </div>

          <div class="form-group">
            <label>Уровень подготовки</label>
            <select class="form-control"
                    name="level" [(ngModel)]="profile.level">
              <option value="beginner">Начинающий</option>
              <option value="medium">Средний</option>
              <option value="advanced">Продвинутый</option>
            </select>
          </div>

          <p class="alert-error" *ngIf="error">{{ error }}</p>

          <button class="btn btn-primary btn-block"
                  type="submit" [disabled]="loading">
            {{ loading ? 'Сохранение...' : 'Сохранить профиль →' }}
          </button>
        </form>
      </section>
    </div>
  `
})
export class HomeComponent implements OnInit {
  profile: Profile = {
    age: null,
    gender: 'male',
    height: null,
    weight: null,
    goal: 'lose',
    level: 'beginner'
  };

  loading = false;
  error = '';

  constructor(
    private api: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loading = true;

    this.api.get<Profile>('/api/profile').subscribe({
      next: profile => {
        if (profile) {
          this.profile = { ...this.profile, ...profile };
        }
        this.loading = false;
      },
      error: err => {
        this.loading = false;

        if (err.status === 401) {
          this.router.navigate(['/auth/login']);
        } else {
          this.error =
            err.error?.message || 'Не удалось загрузить профиль';
        }
      }
    });
  }

  save(): void {
    this.error = '';

    const p = this.profile;

    if (
      p.age === null || p.age < 14 || p.age > 100 ||
      p.height === null || p.height < 100 || p.height > 250 ||
      p.weight === null || p.weight < 25 || p.weight > 300
    ) {
      this.error = 'Проверь правильность введённых данных';
      return;
    }

    if (this.loading) return;

    this.loading = true;

    this.api.post('/api/profile', p).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/cabinet']);
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || 'Ошибка сохранения профиля';
      }
    });
  }
}
