import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TechniqueMindmapComponent } from './technique-mindmap.component';

describe('TechniqueMindmapComponent', () => {
  let component: TechniqueMindmapComponent;
  let fixture: ComponentFixture<TechniqueMindmapComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TechniqueMindmapComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TechniqueMindmapComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
