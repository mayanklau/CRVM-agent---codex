import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThreatIndicatorsComponent } from './threat-indicators.component';

describe('ThreatIndicatorsComponent', () => {
  let component: ThreatIndicatorsComponent;
  let fixture: ComponentFixture<ThreatIndicatorsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ThreatIndicatorsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ThreatIndicatorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
