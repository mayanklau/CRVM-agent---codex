import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TapDiscoveryComponent } from './tap-discovery.component';

describe('TapDiscoveryComponent', () => {
  let component: TapDiscoveryComponent;
  let fixture: ComponentFixture<TapDiscoveryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TapDiscoveryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TapDiscoveryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
