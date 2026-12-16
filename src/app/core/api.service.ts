import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { AdminUser, Profile } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  // URL задеплоенного бэкенда на Render (подставь свой, если отличается)
  private baseUrl = 'https://host489-backend.onrender.com';

  constructor(private http: HttpClient) {}

  get<T>(url: string): Observable<T> {
    return this.http.get<T>(this.baseUrl + url, { withCredentials: true });
  }

  post<T>(url: string, body: unknown): Observable<T> {
    return this.http.post<T>(this.baseUrl + url, body, { withCredentials: true });
  }

  put<T>(url: string, body: unknown): Observable<T> {
    return this.http.put<T>(this.baseUrl + url, body, { withCredentials: true });
  }

  patch<T>(url: string, body: unknown): Observable<T> {
    return this.http.patch<T>(this.baseUrl + url, body, { withCredentials: true });
  }

  delete<T>(url: string): Observable<T> {
    return this.http.delete<T>(this.baseUrl + url, { withCredentials: true });
  }

  // --- Админские методы ---

  getUser(id: number): Observable<AdminUser> {
    return this.get<AdminUser>(`/api/admin/users/${id}`);
  }

  updateUserProfile(id: number, profile: Profile): Observable<unknown> {
    return this.patch(`/api/admin/users/${id}/profile`, profile);
  }

  resetProgress(id: number): Observable<unknown> {
    return this.post(`/api/admin/users/${id}/reset-progress`, {});
  }

  deleteUser(id: number): Observable<unknown> {
    return this.delete(`/api/admin/users/${id}`);
  }
}
