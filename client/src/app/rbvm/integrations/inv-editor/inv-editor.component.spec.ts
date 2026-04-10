import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvEditorComponent } from './inv-editor.component';

describe('InvEditorComponent', () => {
  let component: InvEditorComponent;
  let fixture: ComponentFixture<InvEditorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InvEditorComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(InvEditorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
