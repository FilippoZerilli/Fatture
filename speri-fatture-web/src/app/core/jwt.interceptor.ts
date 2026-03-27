import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler } from '@angular/common/http';
import { TokenService } from './token.service';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  constructor(private token: TokenService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const t = this.token.get();
    if (!t) return next.handle(req);

    return next.handle(
      req.clone({ setHeaders: { Authorization: `Bearer ${t}` } })
    );
  }
}