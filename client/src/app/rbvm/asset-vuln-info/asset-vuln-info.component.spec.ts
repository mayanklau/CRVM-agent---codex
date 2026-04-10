import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetVulnInfoComponent } from './asset-vuln-info.component';

describe('AssetVulnInfoComponent', () => {
  let component: AssetVulnInfoComponent;
  let fixture: ComponentFixture<AssetVulnInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AssetVulnInfoComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AssetVulnInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
