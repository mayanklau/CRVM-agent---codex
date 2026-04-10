import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CrqFlowPopupComponent } from './crq-flow-popup.component';

describe('CrqFlowPopupComponent', () => {
  let component: CrqFlowPopupComponent;
  let fixture: ComponentFixture<CrqFlowPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CrqFlowPopupComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CrqFlowPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
