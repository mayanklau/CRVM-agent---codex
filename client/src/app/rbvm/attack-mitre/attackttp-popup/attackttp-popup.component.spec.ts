import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttackttpPopupComponent } from './attackttp-popup.component';

describe('AttackttpPopupComponent', () => {
  let component: AttackttpPopupComponent;
  let fixture: ComponentFixture<AttackttpPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AttackttpPopupComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AttackttpPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
