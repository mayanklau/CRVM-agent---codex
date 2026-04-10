import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PassiveIotDiscoveryComponent } from './passive-iot-discovery.component';

describe('PassiveIotDiscoveryComponent', () => {
  let component: PassiveIotDiscoveryComponent;
  let fixture: ComponentFixture<PassiveIotDiscoveryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PassiveIotDiscoveryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PassiveIotDiscoveryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
