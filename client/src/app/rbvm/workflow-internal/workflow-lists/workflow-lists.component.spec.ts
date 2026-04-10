import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkflowListsComponent } from './workflow-lists.component';

describe('WorkflowListsComponent', () => {
  let component: WorkflowListsComponent;
  let fixture: ComponentFixture<WorkflowListsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WorkflowListsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WorkflowListsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
