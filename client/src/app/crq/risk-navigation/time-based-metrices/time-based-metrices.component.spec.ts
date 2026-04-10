import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimeBasedMetricesComponent } from './time-based-metrices.component';

describe('TimeBasedMetricesComponent', () => {
  let component: TimeBasedMetricesComponent;
  let fixture: ComponentFixture<TimeBasedMetricesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TimeBasedMetricesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TimeBasedMetricesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
