import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttackLandscapeComponent } from './attack-landscape.component';

describe('AttackLandscapeComponent', () => {
  let component: AttackLandscapeComponent;
  let fixture: ComponentFixture<AttackLandscapeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AttackLandscapeComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AttackLandscapeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
