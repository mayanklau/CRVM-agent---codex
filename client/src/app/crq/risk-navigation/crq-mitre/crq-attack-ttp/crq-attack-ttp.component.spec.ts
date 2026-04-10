import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CrqAttackTtpComponent } from './crq-attack-ttp.component';

describe('CrqAttackTtpComponent', () => {
  let component: CrqAttackTtpComponent;
  let fixture: ComponentFixture<CrqAttackTtpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CrqAttackTtpComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CrqAttackTtpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
