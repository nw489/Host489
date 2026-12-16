import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AdminUser } from '../../core/models';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container">
      <div class="page-heading">
        <h1>Пользователи</h1>
        <p>Управление аккаунтами FITPLAN.</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Всего пользователей</div>
          <div class="stat-value">{{ users.length }}</div>
        </div>

        <div class="stat-card">
          <div class="stat-label">Администраторы</div>
          <div class="stat-value">{{ adminCount }}</div>
        </div>

        <div class="stat-card">
          <div class="stat-label">Обычные аккаунты</div>
          <div class="stat-value">{{ userCount }}</div>
        </div>
      </div>

      <section class="card">
        <div class="table-heading">
          <h2>Все аккаунты</h2>
          <span class="badge">{{ users.length }} записей</span>
        </div>

        <div *ngIf="loading" class="empty-state">
          Загрузка пользователей...
        </div>

        <p class="alert-error" *ngIf="error">{{ error }}</p>

        <div *ngIf="!loading">
          <a *ngFor="let user of users"
             [routerLink]="['/admin', user.id]"
             class="user-row">

            <div class="avatar">
              {{ user.username.charAt(0).toUpperCase() }}
            </div>

            <div class="user-info">
              <strong>{{ user.username }}</strong>
              <span>Регистрация: {{ user.createdAt }}</span>
            </div>

            <div class="user-stats">
              <span>{{ user.currentWeight ?? '—' }} кг</span>
              <span>{{ user.totalWorkouts ?? 0 }} тренировок</span>
            </div>

            <span class="badge" [class.badge-success]="user.role === 'admin'">
              {{ user.role === 'admin' ? 'Админ' : 'Пользователь' }}
            </span>

            <span class="arrow">→</span>
          </a>

          <div *ngIf="users.length === 0" class="empty-state">
            Пользователей пока нет.
          </div>
        </div>

        <button class="btn btn-secondary" (click)="loadUsers()" [disabled]="loading">
          Обновить список
        </button>
      </section>
    </div>
  `
})
export class AdminUsersComponent implements OnInit {
  users: AdminUser[] = [];
  loading = true;
  error = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.error = '';

    this.api.get<AdminUser[]>('/api/admin/users').subscribe({
      next: users => {
        this.users = users;
        this.loading = false;
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || 'Не удалось загрузить пользователей';
      }
    });
  }

  get adminCount(): number {
    return this.users.filter(user => user.role === 'admin').length;
  }

  get userCount(): number {
    return this.users.filter(user => user.role === 'user').length;
  }
}
