import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiveIotDiscoveryComponent } from './active-iot-discovery.component';

describe('ActiveIotDiscoveryComponent', () => {
  let component: ActiveIotDiscoveryComponent;
  let fixture: ComponentFixture<ActiveIotDiscoveryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ActiveIotDiscoveryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ActiveIotDiscoveryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
