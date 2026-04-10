import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LossExposureMetricesComponent } from './loss-exposure-metrices.component';

describe('LossExposureMetricesComponent', () => {
  let component: LossExposureMetricesComponent;
  let fixture: ComponentFixture<LossExposureMetricesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LossExposureMetricesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LossExposureMetricesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
