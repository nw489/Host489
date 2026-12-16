import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

export const adminGuard: CanActivateFn = () => {
  const http = inject(HttpClient);
  const router = inject(Router);

  return http.get<{ authenticated: boolean; role: string }>(
    'https://host489backend.onrender.com/api/me'',
    { withCredentials: true }
  ).pipe(
    map(res => {
      if (!res.authenticated) return router.createUrlTree(['/auth/login']);
      if (res.role !== 'admin') return router.createUrlTree(['/cabinet']);
      return true;
    }),
    catchError(() => of(router.createUrlTree(['/auth/login'])))
  );
};
