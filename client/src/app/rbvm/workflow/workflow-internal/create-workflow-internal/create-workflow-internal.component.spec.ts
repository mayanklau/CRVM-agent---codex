import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateWorkflowInternalComponent } from './create-workflow-internal.component';

describe('CreateWorkflowInternalComponent', () => {
  let component: CreateWorkflowInternalComponent;
  let fixture: ComponentFixture<CreateWorkflowInternalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CreateWorkflowInternalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CreateWorkflowInternalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
