import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LicensedetailComponent } from './licensedetail.component';

describe('LicensedetailComponent', () => {
  let component: LicensedetailComponent;
  let fixture: ComponentFixture<LicensedetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LicensedetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LicensedetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
