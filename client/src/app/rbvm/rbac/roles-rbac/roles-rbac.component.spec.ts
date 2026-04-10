import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RolesRbacComponent } from './roles-rbac.component';

describe('RolesRbacComponent', () => {
  let component: RolesRbacComponent;
  let fixture: ComponentFixture<RolesRbacComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RolesRbacComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RolesRbacComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
