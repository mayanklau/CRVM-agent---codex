import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SampleMindmapComponent } from './sample-mindmap.component';

describe('SampleMindmapComponent', () => {
  let component: SampleMindmapComponent;
  let fixture: ComponentFixture<SampleMindmapComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SampleMindmapComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SampleMindmapComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
