import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KpiMetricsComponent } from './kpi-metrics.component';

describe('KpiMetricsComponent', () => {
  let component: KpiMetricsComponent;
  let fixture: ComponentFixture<KpiMetricsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [KpiMetricsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(KpiMetricsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
