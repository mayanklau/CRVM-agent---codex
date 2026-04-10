import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { CommonService } from '../services/common.service';
import { map, of } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { RbacService } from '../services/rbac.service';

export const authGuard: CanActivateFn = (route, state) => {
  const commonService = inject(CommonService);
  let token = commonService.getItem('token');
  let role = commonService.getItem('role');
  let roleId = commonService.getItem('roleId');
  const router = inject(Router);
  const cookieService = inject(CookieService);
  if (!token) {
    token =
      cookieService.get('token') ??
      JSON.parse(cookieService.get('token')).token;
    role =
      cookieService.get('role') ?? JSON.parse(cookieService.get('role')).role;
    let id = cookieService.get('id') ?? JSON.parse(cookieService.get('id')).id;
    roleId =
      cookieService.get('roleId') ??
      JSON.parse(cookieService.get('roleId')).role;
    commonService.setItem('token', token);
    commonService.setItem('role', role);
    commonService.setItem('roleId', roleId);
    commonService.setItem('id', id);
    cookieService.delete('token');
  }
  if (token && role !== 'user') {
    return true;
  } else if (role === 'user') {
    router.navigate(['/login']);
    return false;
  } else {
    router.navigate(['/login']);
    return false;
  }
};

export const userGuard: CanActivateFn = (route, state) => {
  const commonService = inject(CommonService);
  const token = commonService.getItem('token');
  const role = commonService.getItem('role');
  const router = inject(Router);
  if (token && role === 'user') {
    return true;
  } else {
    console.log('token does not exist');
    router.navigate(['/login']);
    return false;
  }
};

export const adminGuard: CanActivateFn = (route, state) => {
  const commonService = inject(CommonService);
  const token = commonService.getItem('token');
  const role = commonService.getItem('role');
  const router = inject(Router);

  const id = commonService.getItem('id') ?? undefined;

    if (!id) {
    commonService.logout();
    router.navigate(['/login']);
    return of(false);
  }


  return commonService
    .commonApiMethod(
      'assetURL',
      'GET',
      'user',                          
      {},                     
      {},                   
      id                      
    )
    .pipe(
      map((response: any) => {
        if (response?.result[0].RoleId === 1) {
          return true;
        }
        commonService.logout();
        router.navigate(['/login']);
        return false;
      })
    );
};


export const localGuard: CanActivateFn = (route, state) => {
  const document = inject(DOCUMENT);
  if (document.location?.hostname?.includes('localhost')) {
    return true;
  }
  return false;
};

export const systemAdminGuard: CanActivateFn = (route, state) => {
  const commonService = inject(CommonService);
  const token = commonService.getItem('token');
  const role = commonService.getItem('role');
  const router = inject(Router);

  const id = commonService.getItem('id') ?? undefined;

  if (!id) {
    commonService.logout();
    router.navigate(['/login']);
    return of(false);
  }

  return commonService
    .commonApiMethod(
      'assetURL',
      'GET',
      'user',                     
      {},
      {},
      id             
    )
    .pipe(
      map((response: any) => {
        if (response?.result[0].RoleId === 9) {
          return true;
        }
        commonService.logout();
        router.navigate(['/login']);
        return false;
      })
    );
};

export const systemTechnicianGuard: CanActivateFn = (route, state) => {
  const commonService = inject(CommonService);
  const router = inject(Router);

  const id = commonService.getItem('id') ?? undefined;

  if (!id) {
    commonService.logout();
    return of(false); 
  }

  return commonService
    .commonApiMethod('assetURL','GET', 'user', {}, {}, id)
    .pipe(
      map((response: any) => {
        if (response?.result[0].RoleId === 2) {
          return true;
        }
        commonService.logout();
        return false; 
      })
    );
};


export const permissionGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const rbacService = inject(RbacService);

  const currentUrl = state.url.replace(/^\//, '');
  const isAllowed = rbacService.canRead(currentUrl);

  if (isAllowed) {
    return true;
  } else {
    router.navigate(['/unauthorized']);
    return false;
  }
};

export const ownerGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const commonService = inject(CommonService);

  const token = commonService.getItem('token');
  if (!token) {
    router.navigate(['/login']);
    return false;
  }

  const rawId = commonService.getUserID?.();   
  const userId = Number(rawId);

  if (Number.isFinite(userId) && userId === 65) {
    return true;
  }

  // Not authorized
  router.navigate(['/unauthorized']);
  return false;
};