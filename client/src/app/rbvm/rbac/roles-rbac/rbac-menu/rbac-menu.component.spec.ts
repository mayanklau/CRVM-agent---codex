import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RbacMenuComponent } from './rbac-menu.component';

describe('RbacMenuComponent', () => {
  let component: RbacMenuComponent;
  let fixture: ComponentFixture<RbacMenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RbacMenuComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RbacMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
