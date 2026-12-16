import { Routes } from '@angular/router';

import { LoginComponent } from './pages/auth/login.component';
import { RegisterComponent } from './pages/auth/register.component';
import { HomeComponent } from './pages/home/home.component';
import { CabinetComponent } from './pages/cabinet/cabinet.component';
import { AdminUsersComponent } from './pages/admin/admin-users.component';
import { AdminUserDetailComponent } from './pages/admin/admin-user-detail.component';
import { authGuard } from './core/auth.guard';
import { adminGuard } from './core/admin.guard';

export const routes: Routes = [
  { path: 'auth/login', component: LoginComponent },
  { path: 'auth/register', component: RegisterComponent },
  { path: 'home', component: HomeComponent, canActivate: [authGuard] },
  { path: 'cabinet', component: CabinetComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminUsersComponent, canActivate: [adminGuard] },
  { path: 'admin/:id', component: AdminUserDetailComponent, canActivate: [adminGuard] },
  { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
  { path: '**', redirectTo: 'auth/login' }
];
