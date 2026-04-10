import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MitreNodeComponent } from './mitre-node.component';

describe('MitreNodeComponent', () => {
  let component: MitreNodeComponent;
  let fixture: ComponentFixture<MitreNodeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MitreNodeComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MitreNodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
