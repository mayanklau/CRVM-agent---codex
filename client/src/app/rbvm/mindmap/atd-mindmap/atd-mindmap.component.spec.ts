import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ATDMindmapComponent } from './atd-mindmap.component';

describe('AtdMindmapComponent', () => {
  let component: ATDMindmapComponent;
  let fixture: ComponentFixture<ATDMindmapComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ATDMindmapComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ATDMindmapComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
