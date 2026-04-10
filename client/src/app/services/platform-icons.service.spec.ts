import { TestBed } from '@angular/core/testing';

import { PlatformIconsService } from './platform-icons.service';

describe('PlatformIconsService', () => {
  let service: PlatformIconsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PlatformIconsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
