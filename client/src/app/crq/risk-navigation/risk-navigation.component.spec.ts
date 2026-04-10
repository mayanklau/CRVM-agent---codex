import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RiskNavigationComponent } from './risk-navigation.component';

describe('RiskNavigationComponent', () => {
  let component: RiskNavigationComponent;
  let fixture: ComponentFixture<RiskNavigationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RiskNavigationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RiskNavigationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
