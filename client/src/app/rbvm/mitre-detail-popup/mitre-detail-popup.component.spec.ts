import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MitreDetailPopupComponent } from './mitre-detail-popup.component';

describe('MitreDetailPopupComponent', () => {
  let component: MitreDetailPopupComponent;
  let fixture: ComponentFixture<MitreDetailPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MitreDetailPopupComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MitreDetailPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
