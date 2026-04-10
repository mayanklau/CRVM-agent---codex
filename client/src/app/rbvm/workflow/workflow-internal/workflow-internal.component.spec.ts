import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkflowInternalComponent } from './workflow-internal.component';

describe('WorkflowInternalComponent', () => {
  let component: WorkflowInternalComponent;
  let fixture: ComponentFixture<WorkflowInternalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WorkflowInternalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WorkflowInternalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
