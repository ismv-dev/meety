import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Observable, catchError, map, tap, throwError } from 'rxjs';
import { AuthResponse, LoginCredentials, RegisterData, User } from '../models/user.model';

const TOKEN_STORAGE_KEY = 'meety_auth_token';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly _currentUser = signal<User | null>(null);
  private readonly _token = signal<string | null>(null);
  private readonly _isLoading = signal<boolean>(false);

  readonly currentUser = this._currentUser.asReadonly();
  readonly token = this._token.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly isAuthenticated = computed(() => !!this._currentUser());

  constructor() {
    this.restoreSession();
  }

  private restoreSession(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      const storedToken = sessionStorage.getItem(TOKEN_STORAGE_KEY);
      if (storedToken) {
        this._token.set(storedToken);
        this.fetchCurrentUser().subscribe({
          error: () => this.logout(),
        });
      }
    } catch {
      this.clearStorage();
    }
  }

  register(data: RegisterData): Observable<AuthResponse> {
    this._isLoading.set(true);
    return this.http.post<AuthResponse>('/api/auth/register', data).pipe(
      tap((res) => this.handleAuthSuccess(res)),
      catchError((error: HttpErrorResponse) => {
        this._isLoading.set(false);
        const msg = error.error?.error || 'Error al completar el registro. Intenta de nuevo.';
        return throwError(() => new Error(msg));
      })
    );
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    this._isLoading.set(true);
    return this.http.post<AuthResponse>('/api/auth/login', credentials).pipe(
      tap((res) => this.handleAuthSuccess(res)),
      catchError((error: HttpErrorResponse) => {
        this._isLoading.set(false);
        const msg = error.error?.error || 'Credenciales inválidas. Por favor verifica tus datos.';
        return throwError(() => new Error(msg));
      })
    );
  }

  fetchCurrentUser(): Observable<User> {
    return this.http.get<{ user: User }>('/api/auth/me').pipe(
      map((res) => res.user),
      tap((user) => this._currentUser.set(user))
    );
  }

  logout(): void {
    this.clearStorage();
    this._currentUser.set(null);
    this._token.set(null);
    this._isLoading.set(false);
    this.router.navigate(['/login']);
  }

  private handleAuthSuccess(res: AuthResponse): void {
    this._isLoading.set(false);
    this._currentUser.set(res.user);
    this._token.set(res.token);

    if (isPlatformBrowser(this.platformId)) {
      try {
        sessionStorage.setItem(TOKEN_STORAGE_KEY, res.token);
      } catch {
        // Handle storage quota or private mode safely
      }
    }
  }

  private clearStorage(): void {
    if (isPlatformBrowser(this.platformId)) {
      try {
        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      } catch {
        // Ignore storage access error
      }
    }
  }
}
