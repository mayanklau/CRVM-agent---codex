import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RiskscoreLandingComponent } from './riskscore-landing.component';

describe('RiskscoreLandingComponent', () => {
  let component: RiskscoreLandingComponent;
  let fixture: ComponentFixture<RiskscoreLandingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RiskscoreLandingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RiskscoreLandingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
