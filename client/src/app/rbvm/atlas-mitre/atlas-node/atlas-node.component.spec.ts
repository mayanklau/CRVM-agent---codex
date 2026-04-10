import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AtlasNodeComponent } from './atlas-node.component';

describe('AtlasNodeComponent', () => {
  let component: AtlasNodeComponent;
  let fixture: ComponentFixture<AtlasNodeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AtlasNodeComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AtlasNodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
