import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CrqWorkflowComponent } from './crq-workflow.component';

describe('CrqWorkflowComponent', () => {
  let component: CrqWorkflowComponent;
  let fixture: ComponentFixture<CrqWorkflowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CrqWorkflowComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CrqWorkflowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
