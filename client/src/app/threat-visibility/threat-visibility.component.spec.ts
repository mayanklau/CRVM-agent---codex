import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThreatVisibilityComponent } from './threat-visibility.component';

describe('ThreatVisibilityComponent', () => {
  let component: ThreatVisibilityComponent;
  let fixture: ComponentFixture<ThreatVisibilityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ThreatVisibilityComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ThreatVisibilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
