import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RiskReturnMetricesComponent } from './risk-return-metrices.component';

describe('RiskReturnMetricesComponent', () => {
  let component: RiskReturnMetricesComponent;
  let fixture: ComponentFixture<RiskReturnMetricesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RiskReturnMetricesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RiskReturnMetricesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
