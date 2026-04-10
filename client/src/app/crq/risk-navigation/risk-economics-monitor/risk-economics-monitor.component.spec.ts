import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RiskEconomicsMonitorComponent } from './risk-economics-monitor.component';

describe('RiskEconomicsMonitorComponent', () => {
  let component: RiskEconomicsMonitorComponent;
  let fixture: ComponentFixture<RiskEconomicsMonitorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RiskEconomicsMonitorComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RiskEconomicsMonitorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
