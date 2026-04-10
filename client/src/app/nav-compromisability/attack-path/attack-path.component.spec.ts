import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttackPathComponent } from './attack-path.component';

describe('AttackPathComponent', () => {
  let component: AttackPathComponent;
  let fixture: ComponentFixture<AttackPathComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AttackPathComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AttackPathComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
