import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MitreVisibilityComponent } from './mitre-visibility.component';

describe('MitreVisibilityComponent', () => {
  let component: MitreVisibilityComponent;
  let fixture: ComponentFixture<MitreVisibilityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MitreVisibilityComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MitreVisibilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
