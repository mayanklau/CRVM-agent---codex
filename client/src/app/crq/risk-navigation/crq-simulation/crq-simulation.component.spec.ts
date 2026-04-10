import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CrqSimulationComponent } from './crq-simulation.component';

describe('CrqSimulationComponent', () => {
  let component: CrqSimulationComponent;
  let fixture: ComponentFixture<CrqSimulationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CrqSimulationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CrqSimulationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
