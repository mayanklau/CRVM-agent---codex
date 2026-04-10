import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttackMitreComponent } from './attack-mitre.component';

describe('AttackMitreComponent', () => {
  let component: AttackMitreComponent;
  let fixture: ComponentFixture<AttackMitreComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AttackMitreComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AttackMitreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
