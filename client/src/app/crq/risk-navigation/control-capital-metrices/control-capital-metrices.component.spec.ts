import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ControlCapitalMetricesComponent } from './control-capital-metrices.component';

describe('ControlCapitalMetricesComponent', () => {
  let component: ControlCapitalMetricesComponent;
  let fixture: ComponentFixture<ControlCapitalMetricesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ControlCapitalMetricesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ControlCapitalMetricesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
