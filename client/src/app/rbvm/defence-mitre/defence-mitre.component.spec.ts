import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DefenceMitreComponent } from './defence-mitre.component';

describe('DefenceMitreComponent', () => {
  let component: DefenceMitreComponent;
  let fixture: ComponentFixture<DefenceMitreComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DefenceMitreComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DefenceMitreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
