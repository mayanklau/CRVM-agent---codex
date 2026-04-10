import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuRiskAnalysisComponent } from './bu-risk-analysis.component';

describe('BuRiskAnalysisComponent', () => {
  let component: BuRiskAnalysisComponent;
  let fixture: ComponentFixture<BuRiskAnalysisComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BuRiskAnalysisComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BuRiskAnalysisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
