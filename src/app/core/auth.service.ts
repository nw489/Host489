import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { AuthState } from './models';

interface AuthResponse {
  success?: boolean;
  authenticated?: boolean;
  message?: string;
  role?: string;
  username?: string;
  user?: {
    id?: number;
    username?: string;
    role?: string;
  };
}


@Injectable({
  providedIn: 'root'
})
export class AuthService {

private readonly API = 'https://host489backend.onrender.com/api';

  private subject = new BehaviorSubject<AuthState>({
    authenticated: false,
    role: null,
    username: null
  });

  state$ = this.subject.asObservable();

  constructor(private http: HttpClient) {}

  get currentState(): AuthState {
    return this.subject.value;
  }

  private setState(response: AuthResponse, fallbackUsername?: string): void {
    this.subject.next({
      authenticated: true,
      role: response.user?.role ?? response.role ?? 'user',
      username: response.user?.username ?? response.username ?? fallbackUsername ?? null
    });
  }

  clearState(): void {
    this.subject.next({
      authenticated: false,
      role: null,
      username: null
    });
  }

  login(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.API}/login`,
      { username, password },
      { withCredentials: true }
    ).pipe(
      tap(response => this.setState(response, username))
    );
  }

  register(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.API}/register`,
      { username, password },
      { withCredentials: true }
    ).pipe(
      tap(response => this.setState(response, username))
    );
  }

  checkAuth(): Observable<AuthState> {
    return this.http.get<AuthResponse>(
      `${this.API}/me`,
      { withCredentials: true }
    ).pipe(
      map(response => {
        if (response.authenticated) {
          this.setState(response);
        } else {
          this.clearState();
        }
        return this.currentState;
      }),
      catchError(() => {
        this.clearState();
        return of(this.currentState);
      })
    );
  }

  logout(): Observable<any> {
    return this.http.post(
      `${this.API}/logout`,
      {},
      { withCredentials: true }
    ).pipe(
      tap(() => this.clearState()),
      catchError(error => {
        this.clearState();
        return throwError(() => error);
      })
    );
  }
}
