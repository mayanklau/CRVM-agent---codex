import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetRiskMonitorComponent } from './asset-risk-monitor.component';

describe('AssetRiskMonitorComponent', () => {
  let component: AssetRiskMonitorComponent;
  let fixture: ComponentFixture<AssetRiskMonitorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AssetRiskMonitorComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AssetRiskMonitorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
