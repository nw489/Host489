import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { AdminUser, Profile } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  // Пусто, потому что во всех компонентах уже передаётся '/api/...'
  private baseUrl = '';

  constructor(private http: HttpClient) {}

  get<T>(url: string): Observable<T> {
    return this.http.get<T>(this.baseUrl + url);
  }

  post<T>(url: string, body: unknown): Observable<T> {
    return this.http.post<T>(this.baseUrl + url, body);
  }

  put<T>(url: string, body: unknown): Observable<T> {
    return this.http.put<T>(this.baseUrl + url, body);
  }

  delete<T>(url: string): Observable<T> {
    return this.http.delete<T>(this.baseUrl + url);
  }

  // --- Админские методы, которые используются в admin-компонентах ---

  getUser(id: number): Observable<AdminUser> {
    return this.http.get<AdminUser>(`${this.baseUrl}/api/admin/users/${id}`);
  }

  updateUserProfile(id: number, profile: Profile): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/api/admin/users/${id}/profile`, profile);
  }

  resetProgress(id: number): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/api/admin/users/${id}/reset`, {});
  }

  deleteUser(id: number): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/api/admin/users/${id}`);
  }
}
