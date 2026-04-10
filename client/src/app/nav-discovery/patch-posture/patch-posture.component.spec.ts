import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatchPostureComponent } from './patch-posture.component';

describe('PatchPostureComponent', () => {
  let component: PatchPostureComponent;
  let fixture: ComponentFixture<PatchPostureComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PatchPostureComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PatchPostureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
