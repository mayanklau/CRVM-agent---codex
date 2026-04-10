import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TechnicianPanelComponent } from './technician-panel.component';

describe('TechnicianPanelComponent', () => {
  let component: TechnicianPanelComponent;
  let fixture: ComponentFixture<TechnicianPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TechnicianPanelComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TechnicianPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
