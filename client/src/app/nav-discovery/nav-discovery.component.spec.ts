import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavDiscoveryComponent } from './nav-discovery.component';

describe('NavDiscoveryComponent', () => {
  let component: NavDiscoveryComponent;
  let fixture: ComponentFixture<NavDiscoveryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NavDiscoveryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(NavDiscoveryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
