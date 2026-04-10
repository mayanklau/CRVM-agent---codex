import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AtlasSearchComponent } from './atlas-search.component';

describe('AtlasSearchComponent', () => {
  let component: AtlasSearchComponent;
  let fixture: ComponentFixture<AtlasSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AtlasSearchComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AtlasSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
