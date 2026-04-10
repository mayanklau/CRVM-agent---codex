import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttackVisibilityComponent } from './attack-visibility.component';

describe('AttackVisibilityComponent', () => {
  let component: AttackVisibilityComponent;
  let fixture: ComponentFixture<AttackVisibilityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AttackVisibilityComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AttackVisibilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
