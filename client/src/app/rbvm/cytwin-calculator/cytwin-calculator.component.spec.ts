import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CytwinCalculatorComponent } from './cytwin-calculator.component';

describe('CytwinCalculatorComponent', () => {
  let component: CytwinCalculatorComponent;
  let fixture: ComponentFixture<CytwinCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CytwinCalculatorComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CytwinCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
