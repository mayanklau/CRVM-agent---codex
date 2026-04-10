import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThreatImpactComponent } from './threat-impact.component';

describe('ThreatImpactComponent', () => {
  let component: ThreatImpactComponent;
  let fixture: ComponentFixture<ThreatImpactComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ThreatImpactComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ThreatImpactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
