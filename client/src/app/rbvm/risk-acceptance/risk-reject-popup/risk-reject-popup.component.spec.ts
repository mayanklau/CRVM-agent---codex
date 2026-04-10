import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RiskRejectPopupComponent } from './risk-reject-popup.component';

describe('RiskRejectPopupComponent', () => {
  let component: RiskRejectPopupComponent;
  let fixture: ComponentFixture<RiskRejectPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RiskRejectPopupComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RiskRejectPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
