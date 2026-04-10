import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThreatVulnComponent } from './threat-vuln.component';

describe('ThreatVulnComponent', () => {
  let component: ThreatVulnComponent;
  let fixture: ComponentFixture<ThreatVulnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ThreatVulnComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ThreatVulnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
