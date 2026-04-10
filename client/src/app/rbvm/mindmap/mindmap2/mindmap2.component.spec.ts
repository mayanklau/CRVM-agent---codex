import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Mindmap2Component } from './mindmap2.component';

describe('Mindmap2Component', () => {
  let component: Mindmap2Component;
  let fixture: ComponentFixture<Mindmap2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Mindmap2Component]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(Mindmap2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
