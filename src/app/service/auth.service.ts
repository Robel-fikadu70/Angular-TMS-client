import { HttpClient } from '@angular/common/http';
import { inject, Injectable, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

export interface TmsUser {
  email: string;
  displayName: string;
  role: string;
}
export interface LoginRequest {
  email: string;
  password: string;
}
export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: string;
}
export interface AuthRespose {
  accessToken: string;
  refreshToken: string;
}

@Service()
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  public accessToken = signal<string | null>(null);
  currentUser = signal<TmsUser | null>(null);

  getAccessToken(): string | null {
    return this.accessToken();
  }

  hasRole(role: string): boolean {
    const user = this.currentUser();
    return user?.role === role;
  }

  // Silent Refresh on App Startup (Survives Page Reloads)
  async checkAuthStatus(): Promise<boolean> {
    const refreshToken = sessionStorage.getItem('refreshToken');
    if (!refreshToken) return false;

    try {
      const res = await firstValueFrom(
        this.http.post<AuthRespose>('/api/v1/auth/refresh', { refreshToken }),
      );
      this.setSession(res);
      return true;
    } catch {
      this.logOut();
      return false;
    }
  }

  async login(credentials: LoginRequest): Promise<void> {
    const res = await firstValueFrom(
      this.http.post<AuthRespose>('/api/v1/auth/login', credentials),
    );
    this.setSession(res);
    this.router.navigate(['/dashboard'])
  }

  private setSession(res: AuthRespose): void {
    this.accessToken.set(res.accessToken);
    sessionStorage.setItem('refreshToken', res.refreshToken);

    //Decode user payload from jwt
    const payload = JSON.parse(atob(res.accessToken.split('.')[1]));
    this.currentUser.set({
      email: payload.email || payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || payload.sub,
      displayName: payload.name || payload.email || payload['FirstName'] || 'User',
      role:
        payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
        payload.role || 'Anonymus'
    });
  }

  async register(data: RegisterRequest): Promise<void> {
    await firstValueFrom(this.http.post('/api/v2/auth/register', data));
    this.router.navigate(['/login']);
  }

  logOut(): void {
    this.accessToken.set(null);
    this.currentUser.set(null);
    sessionStorage.removeItem('refreshToken');
    this.router.navigate(['/login']);
  }
}
