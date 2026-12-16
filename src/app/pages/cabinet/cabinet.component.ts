import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { ApiService } from '../../core/api.service';
import { Dashboard, TodayWorkout } from '../../core/models';

@Component({
  selector: 'app-cabinet',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="page-heading">
        <h1>Личный кабинет</h1>
        <p>Отслеживай тренировки и следи за результатами.</p>
      </div>

      <div *ngIf="loading" class="card empty-state">
        Загрузка данных...
      </div>

      <p class="alert-error" *ngIf="!loading && error">{{ error }}</p>

      <ng-container *ngIf="!loading && dashboard">
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-label">Выполнено тренировок</div>
            <div class="stat-value">{{ dashboard.total_workouts }}</div>
            <div class="stat-caption">За всё время</div>
          </div>

          <div class="stat-card">
            <div class="stat-label">Текущий вес</div>
            <div class="stat-value">
              {{ dashboard.profile?.weight ?? '—' }} <small>кг</small>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-label">Рост</div>
            <div class="stat-value">
              {{ dashboard.profile?.height ?? '—' }} <small>см</small>
            </div>
          </div>
        </div>

        <div class="content-grid">
          <section class="card workout-card" *ngIf="workout">
            <div class="workout-top">
              <div>
                <span class="eyebrow">ПЛАН НА СЕГОДНЯ</span>
                <h2>{{ workout.name }}</h2>
                <p>{{ workout.date }}</p>
              </div>

              <span class="badge" [class.badge-success]="workout.completed">
                {{ workout.completed ? 'Завершено' : 'В процессе' }}
              </span>
            </div>

            <div *ngIf="workout.exercises.length === 0" class="empty-state">
              <h3>День восстановления</h3>
              <p>Сегодня можно отдохнуть и восстановить силы.</p>
            </div>

            <div *ngFor="let ex of workout.exercises; let i = index" class="exercise">
              <div class="exercise-heading">
                <h3>{{ i + 1 }}. {{ ex.name }}</h3>
                <span>{{ ex.sets }} подхода × {{ ex.reps }}</span>
              </div>

              <div class="sets-header">
                <span>Подход</span>
                <span>Вес (кг)</span>
                <span>Повторы</span>
                <span>Готово</span>
              </div>

              <div *ngFor="let set of ex.sets_data; let j = index" class="set-row">
                <span>{{ j + 1 }}</span>

                <input type="number" min="0" step="0.5"
                       [(ngModel)]="set.weight"
                       [name]="'weight-' + i + '-' + j"
                       [disabled]="workout.completed">

                <input type="number" min="1"
                       [(ngModel)]="set.reps"
                       [name]="'reps-' + i + '-' + j"
                       [disabled]="workout.completed">

                <input type="checkbox"
                       [(ngModel)]="set.done"
                       [name]="'done-' + i + '-' + j"
                       [disabled]="workout.completed">
              </div>
            </div>

            <div class="workout-actions" *ngIf="workout.exercises.length">
              <div class="progress-label">
                <span>Выполнено подходов</span>
                <b>{{ completedSets }} / {{ totalSets }}</b>
              </div>

              <div class="progress-track">
                <div class="progress-fill" [style.width.%]="completionPercent"></div>
              </div>

              <button class="btn btn-secondary btn-block"
                      (click)="saveProgress()"
                      [disabled]="saving || workout.completed">
                {{ saving ? 'Сохранение...' : 'Сохранить прогресс' }}
              </button>

              <button class="btn btn-primary btn-block"
                      (click)="completeWorkout()"
                      [disabled]="!allDone() || saving || workout.completed">
                Завершить тренировку
              </button>
            </div>

            <p class="alert-success" *ngIf="message">{{ message }}</p>
            <p class="alert-error" *ngIf="error">{{ error }}</p>
          </section>

          <aside class="side-column">
            <section class="card">
              <h3 class="card-title">Обновить вес</h3>
              <p class="muted">Добавь новое значение в историю.</p>

              <form (ngSubmit)="addWeight()">
                <div class="form-group">
                  <label>Вес (кг)</label>
                  <input class="form-control"
                         type="number" min="25" max="300" step="0.1"
                         name="newWeight"
                         [(ngModel)]="newWeight" required>
                </div>

                <button class="btn btn-primary btn-block" [disabled]="weightLoading">
                  {{ weightLoading ? 'Сохранение...' : 'Добавить вес' }}
                </button>
              </form>
            </section>

            <section class="card">
              <h3 class="card-title">История тренировок</h3>

              <div *ngIf="!dashboard?.workout_history?.length" class="empty-state">
                Пока нет тренировок.
              </div>

              <div *ngFor="let item of (dashboard?.workout_history ?? []).slice(0, 7)"
                   class="history-item">
                <div>
                  <strong>{{ item.name }}</strong>
                  <p>{{ item.workoutDate }}</p>
                </div>
                <span [class.done]="item.completed">
                  {{ item.completed ? 'Готово' : 'Не выполнено' }}
                </span>
              </div>
            </section>

            <section class="card">
              <h3 class="card-title">История веса</h3>

              <div *ngIf="!dashboard?.weight_history?.length" class="empty-state">
                История веса пока пуста.
              </div>

              <div *ngFor="let item of recentWeights" class="history-item">
                <div>
                  <strong>{{ item.weight }} кг</strong>
                  <p>{{ item.recordDate }}</p>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </ng-container>
    </div>
  `
})
export class CabinetComponent implements OnInit {
  dashboard: Dashboard | null = null;
  workout: TodayWorkout | null = null;

  loading = true;
  saving = false;
  weightLoading = false;

  newWeight: number | null = null;
  message = '';
  error = '';

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    console.log('Cabinet: loadData start');
    this.loading = true;
    this.error = '';

    forkJoin({
      dashboard: this.api.get<Dashboard>('/api/dashboard'),
      workout: this.api.get<TodayWorkout>('/api/today')
    }).subscribe({
      next: result => {
        console.log('Cabinet: loadData success', result);
        this.dashboard = result.dashboard;
        this.workout = result.workout;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: err => {
        console.log('Cabinet: loadData error', err);
        this.loading = false;
        this.error = err.error?.message || `Ошибка загрузки: ${err.status}`;
        this.cdr.detectChanges();
      }
    });
  }

  get totalSets(): number {
    return this.workout?.exercises.reduce(
      (sum, ex) => sum + ex.sets_data.length, 0
    ) ?? 0;
  }

  get completedSets(): number {
    return this.workout?.exercises.reduce(
      (sum, ex) => sum + ex.sets_data.filter(s => s.done).length, 0
    ) ?? 0;
  }

  get completionPercent(): number {
    return this.totalSets
      ? Math.round(this.completedSets / this.totalSets * 100)
      : 0;
  }

  get recentWeights() {
    const history = this.dashboard?.weight_history ?? [];
    return [...history]
      .sort((a, b) =>
        new Date(b.recordDate).getTime() -
        new Date(a.recordDate).getTime()
      ).slice(0, 5);
  }

  allDone(): boolean {
    return !!this.workout &&
      this.totalSets > 0 &&
      this.completedSets === this.totalSets;
  }

  saveProgress(): void {
    if (!this.workout || this.workout.completed || this.saving) return;

    this.saving = true;
    this.error = '';
    this.message = '';

    this.api.post('/api/progress', {
      date: this.workout.date,
      exercises: this.workout.exercises
    }).subscribe({
      next: () => {
        this.saving = false;
        this.message = 'Прогресс успешно сохранён';
        this.cdr.detectChanges();
      },
      error: err => {
        this.saving = false;
        this.error = err.error?.message || 'Ошибка сохранения';
        this.cdr.detectChanges();
      }
    });
  }

  completeWorkout(): void {
    if (!this.workout || !this.allDone() ||
      this.workout.completed || this.saving) return;

    this.saving = true;
    this.error = '';
    this.message = '';

    this.api.post('/api/progress', {
      date: this.workout.date,
      exercises: this.workout.exercises
    }).subscribe({
      next: () => {
        this.api.post('/api/complete', {
          date: this.workout!.date
        }).subscribe({
          next: () => {
            this.saving = false;
            this.message = 'Тренировка завершена!';
            this.loadData();
          },
          error: err => {
            this.saving = false;
            this.error = err.error?.message || 'Не удалось завершить тренировку';
            this.cdr.detectChanges();
          }
        });
      },
      error: err => {
        this.saving = false;
        this.error = err.error?.message || 'Не удалось сохранить подходы';
        this.cdr.detectChanges();
      }
    });
  }

  addWeight(): void {
    if (
      this.newWeight === null ||
      !Number.isFinite(this.newWeight) ||
      this.newWeight < 25 ||
      this.newWeight > 300
    ) {
      this.error = 'Укажи вес от 25 до 300 кг';
      return;
    }

    if (this.weightLoading) return;

    this.weightLoading = true;
    this.error = '';

    this.api.post('/api/weight', {
      weight: this.newWeight
    }).subscribe({
      next: () => {
        this.weightLoading = false;
        this.newWeight = null;
        this.loadData();
      },
      error: err => {
        this.weightLoading = false;
        this.error = err.error?.message || 'Ошибка добавления веса';
        this.cdr.detectChanges();
      }
    });
  }
}
