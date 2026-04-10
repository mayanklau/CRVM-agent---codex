import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttackdefenceComponent } from './attackdefence.component';

describe('AttackdefenceComponent', () => {
  let component: AttackdefenceComponent;
  let fixture: ComponentFixture<AttackdefenceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AttackdefenceComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AttackdefenceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
