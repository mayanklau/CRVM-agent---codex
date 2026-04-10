import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiveThreatsComponent } from './active-threats.component';

describe('ActiveThreatsComponent', () => {
  let component: ActiveThreatsComponent;
  let fixture: ComponentFixture<ActiveThreatsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ActiveThreatsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ActiveThreatsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
