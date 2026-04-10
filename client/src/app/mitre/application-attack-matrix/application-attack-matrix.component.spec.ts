import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationAttackMatrixComponent } from './application-attack-matrix.component';

describe('ApplicationAttackMatrixComponent', () => {
  let component: ApplicationAttackMatrixComponent;
  let fixture: ComponentFixture<ApplicationAttackMatrixComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ApplicationAttackMatrixComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ApplicationAttackMatrixComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
