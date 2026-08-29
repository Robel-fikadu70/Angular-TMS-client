import { ApplicationConfig, inject, provideAppInitializer, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient, withInterceptors, withXsrfConfiguration } from '@angular/common/http';
import { credentialsInterceptor } from './interceptors/credentials.interceptor';
import { errorInterceptor } from './interceptors/error.interceptor';
import { jwtInterceptor } from './interceptors/jwt.interceptor';
import { AuthService } from './service/auth.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([jwtInterceptor])),
    provideAppInitializer(() => {
      const auth = inject(AuthService);
      return auth.checkAuthStatus();
    })
    // provideHttpClient(
    //   withInterceptors([credentialsInterceptor, errorInterceptor]),
    //   withXsrfConfiguration({
    //     cookieName: 'XSRF-TOKEN', // Cookie name set by .NET server
    //     headerName: 'X-XSRF-TOKEN', // Header expected by .NET server
    //   }),
    // ),
  ],
};
