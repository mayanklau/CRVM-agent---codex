import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpHeaders,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { CommonService } from '../services/common.service';
import { LoaderService } from '../services/loader.service';
import { environment } from '../../environments/environment.development';
import { MessageService } from 'primeng/api';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  scanRefNumber: any;
  zoneId: number = 1;
  scannerId: number = 1;
  previousScannerId: number = 1;

  constructor(
    private commonService: CommonService,
    private router: Router,
    private loaderService: LoaderService,
    private messageService: MessageService
  ) {
    this.commonService.currentZone.subscribe((zoneId) => {
      this.scannerId = Number(this.commonService.currentScanner);
      if (this.zoneId !== zoneId || this.scannerId != this.previousScannerId) {
        this.zoneId = zoneId;
        this.previousScannerId = this.scannerId;
        this.scanRefNumber = 0;
        commonService.setItem('scanRefNumber', '0');
      } else {
        this.scanRefNumber = Number(this.commonService.currentRefNumber);
      }
    });
  }

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return next.handle(this.addAuthToken(request)).pipe(
      catchError((error) => {
        // If token expired, clear token and redirect to login page
        if (error.status === 403) {
          // localStorage.clear();
          this.loaderService.hide();
          this.commonService.continueSession(true);
          // this.router.navigate(['/login']);
        } else if (
          error.status === 401 &&
          error.error.error === 'Unauthorized: Invalid session'
        ) {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Invalid Session!',
          });
          this.commonService.clearStorage();
          this.loaderService.hide();
          this.router.navigate(['/login']);
        }
        throw error;
      })
    );
  }

  addAuthToken(request: HttpRequest<any>) {
    const token = this.commonService.getItem('token');
    let headers = new HttpHeaders({
      'Cache-Control': 'no-cache',
    });
    // Use a custom token for specific endpoints
    const graphqlUrls = ['/graphql'];
    if (graphqlUrls.some((url) => request.url.includes(url))) {
      const customToken = environment.openCtiAuth;
      headers = headers.set('Authorization', `Bearer ${customToken}`);
    } else {
      const openBas = ['/api'];
      if (openBas.some((url) => request.url.includes(url))) {
        const customToken = environment.openBasAuth;
        headers = headers.set('Authorization', `${customToken}`);
      } else {
        // Default token handling
        headers = headers.set('Authorization', `${token}`);
      }
    }

    const customScanRefNumber = request.headers.get('scanrefNumber');
    const skipScanRef = request.headers.get('skipscanref') === 'true';
    const urlParams = new URLSearchParams(request.url.split('?')[1] || '');
    if (skipScanRef) {
    } else if (customScanRefNumber) {
      headers = headers.set('scanrefNumber', customScanRefNumber);
    } else if (
      this.scanRefNumber !== undefined &&
      this.scanRefNumber !== null
    ) {
      const hasZoneId = urlParams.has('zoneId');
      const hasScannerId = urlParams.has('scannerId');
      if (hasZoneId && hasScannerId) {
        headers = headers.set('scanrefNumber', String(this.scanRefNumber));
      }
    } else {
      console.warn('scanRefNumber is not set or invalid');
    }
    return request.clone({ headers });
  }
}
