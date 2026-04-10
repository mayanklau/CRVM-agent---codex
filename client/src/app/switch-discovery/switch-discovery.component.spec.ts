import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SwitchDiscoveryComponent } from './switch-discovery.component';

describe('SwitchDiscoveryComponent', () => {
  let component: SwitchDiscoveryComponent;
  let fixture: ComponentFixture<SwitchDiscoveryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SwitchDiscoveryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SwitchDiscoveryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
