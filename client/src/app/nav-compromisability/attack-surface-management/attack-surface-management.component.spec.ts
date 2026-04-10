import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttackSurfaceManagementComponent } from './attack-surface-management.component';

describe('AttackSurfaceManagementComponent', () => {
  let component: AttackSurfaceManagementComponent;
  let fixture: ComponentFixture<AttackSurfaceManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AttackSurfaceManagementComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AttackSurfaceManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
