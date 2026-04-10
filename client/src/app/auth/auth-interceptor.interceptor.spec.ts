import { TestBed } from '@angular/core/testing';
import {
  HTTP_INTERCEPTORS,
  HttpClient,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { AuthInterceptor } from './auth-interceptor.interceptor';
import {
  HttpTestingController,
  HttpClientTestingModule,
} from '@angular/common/http/testing';
import { inject } from '@angular/core';
import { CommonService } from '../services/common.service';
describe('AuthInterceptor', () => {
  let httpTestingController: HttpTestingController;
  let httpClient: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: HTTP_INTERCEPTORS,
          useClass: AuthInterceptor,
          multi: true,
        },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should add Authorization header with token if token exists', () => {
    const token = 'your_token';
    const commonService= inject(CommonService);
    commonService.setItem('token', token);

    httpClient.get('/api/data').subscribe();

    const req = httpTestingController.expectOne('/api/data');

    expect(req.request.headers.has('Authorization')).toBeTruthy();
    expect(req.request.headers.get('Authorization')).toEqual(`Bearer ${token}`);

    req.flush({}); // Complete the request
  });

  it('should not add Authorization header if token does not exist', () => {
    localStorage.removeItem('token');

    httpClient.get('/api/data').subscribe();

    const req = httpTestingController.expectOne('/api/data');

    expect(req.request.headers.has('Authorization')).toBeFalsy();

    req.flush({}); // Complete the request
  });
});
