import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UcfPopupComponent } from './ucf-popup.component';

describe('UcfPopupComponent', () => {
  let component: UcfPopupComponent;
  let fixture: ComponentFixture<UcfPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UcfPopupComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UcfPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
