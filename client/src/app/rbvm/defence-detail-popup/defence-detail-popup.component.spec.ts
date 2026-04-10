import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DefenceDetailPopupComponent } from './defence-detail-popup.component';

describe('DefenceDetailPopupComponent', () => {
  let component: DefenceDetailPopupComponent;
  let fixture: ComponentFixture<DefenceDetailPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DefenceDetailPopupComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DefenceDetailPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
