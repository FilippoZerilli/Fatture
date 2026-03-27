import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { TokenService } from './token.service';
import { tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = environment.apiBaseUrl;

  constructor(private http: HttpClient, private token: TokenService) {}

  login(username: string, password: string) {
    return this.http
      .post<{ accessToken: string }>(`${this.base}/auth/login`, { username, password })
      .pipe(tap(r => this.token.set(r.accessToken)));
  }

  logout() {
    this.token.clear();
  }
}