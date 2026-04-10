import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavCompromisabilityComponent } from './nav-compromisability.component';

describe('NavCompromisabilityComponent', () => {
  let component: NavCompromisabilityComponent;
  let fixture: ComponentFixture<NavCompromisabilityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NavCompromisabilityComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(NavCompromisabilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
