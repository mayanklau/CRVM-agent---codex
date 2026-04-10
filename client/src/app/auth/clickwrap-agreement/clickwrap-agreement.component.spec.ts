import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClickwrapAgreementComponent } from './clickwrap-agreement.component';

describe('ClickwrapAgreementComponent', () => {
  let component: ClickwrapAgreementComponent;
  let fixture: ComponentFixture<ClickwrapAgreementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClickwrapAgreementComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ClickwrapAgreementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
