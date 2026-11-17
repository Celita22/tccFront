import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const token = sessionStorage.getItem('nzoji_access_token');

  const isBackendRequest =
    req.url.startsWith('http://localhost:8080/api/');

  const isPublicRequest =
    req.url.includes('/api/public/') ||
    req.url.endsWith('/auth/login') ||
    req.url.includes('/auth/register/') ||
    req.url.endsWith('/auth/forgot-password') ||
    req.url.endsWith('/auth/reset-password');

  if (!token || !isBackendRequest || isPublicRequest) {
    return next(req);
  }

  const authenticatedRequest = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  return next(authenticatedRequest);
};