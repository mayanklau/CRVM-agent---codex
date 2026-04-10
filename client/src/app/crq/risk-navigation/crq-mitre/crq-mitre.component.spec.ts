import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CrqMitreComponent } from './crq-mitre.component';

describe('CrqMitreComponent', () => {
  let component: CrqMitreComponent;
  let fixture: ComponentFixture<CrqMitreComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CrqMitreComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CrqMitreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
