import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThreatGraphComponent } from './threat-graph.component';

describe('ThreatGraphComponent', () => {
  let component: ThreatGraphComponent;
  let fixture: ComponentFixture<ThreatGraphComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ThreatGraphComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ThreatGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
