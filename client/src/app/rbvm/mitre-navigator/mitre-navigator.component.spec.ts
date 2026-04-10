import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MitreNavigatorComponent } from './mitre-navigator.component';

describe('MitreNavigatorComponent', () => {
  let component: MitreNavigatorComponent;
  let fixture: ComponentFixture<MitreNavigatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MitreNavigatorComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MitreNavigatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
