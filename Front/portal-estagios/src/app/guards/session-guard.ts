import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';


export const sessionGuard: CanActivateFn = () => {
  return sessionStorage.getItem('nzoji_access_token')
    ? true : inject(Router).createUrlTree(['/login']);
};
